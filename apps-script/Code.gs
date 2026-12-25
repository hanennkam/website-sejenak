/**
 * Sistem tempahan dan kru Sejenak Photobooth.
 * Google Sheet ni ialah database. Website ialah borang customer, dan /kru ialah paparan owner dan kru.
 * Cara pasang: baca README.md dalam folder yang sama.
 */
const TABS = {
  Kru: ['id', 'nama', 'phone', 'bank', 'akaun', 'pin', 'salt', 'setuju', 'status'],
  Job: ['id', 'tarikh', 'mula', 'tamat', 'majlis', 'lokasi', 'contact', 'pakej', 'frame', 'nota', 'status', 'gerak', 'setup', 'balik', 'foto',
    'customer', 'customer_phone', 'harga', 'hold', 'resit', 'deposit_pada', 'baki_pada'],
  Tutup: ['tarikh', 'sebab'],
  Tugasan: ['id', 'job', 'kru', 'jawapan', 'sebab', 'jawab_pada', 'upah', 'dibayar_pada'],
  Report: ['job', 'kru', 'masa', 'strip', 'kertas', 'rosak', 'problem', 'feedback', 'claim'],
  Barang: ['nama', 'jumlah', 'model'],
};

const BARANG = [
  'Kamera, bateri spare dan charger', 'Tripod atau stand kamera', 'Lampu, stand dan spare', 'Laptop atau tablet dan charger',
  'Printer, kabel power dan kabel USB', 'Roll kertas dalam printer', 'Roll kertas spare', 'Backdrop, stand dan klip',
  'Extension wire', 'Gaffer tape, gunting, kain lap', 'Hotspot atau modem', 'Signage QR dan Instagram', 'Props',
];

// Kalau harga berubah, tukar juga dalam src/site.ts.
const PAKEJ = { '2jam': { jam: 2, harga: 700 }, '4jam': { jam: 4, harga: 1000 } };
const DEPOSIT = 0.5;
const HOLD_JAM = 24; // tarikh disimpan selama ni sementara tunggu resit deposit
const AWAL_HARI = 3; // tempahan paling lewat berapa hari sebelum event
const MAX_HARI = 365;

const TZ = 'Asia/Kuala_Lumpur';
const SESSION_DAYS = 30;

/** Jalankan sekali je masa pasang. Selamat kalau terjalan dua kali. */
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(TABS).forEach((name) => {
    if (book.getSheetByName(name)) return;
    const sheet = book.insertSheet(name);
    sheet.getRange(1, 1, sheet.getMaxRows(), TABS[name].length).setNumberFormat('@');
    sheet.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    if (name === 'Barang') BARANG.forEach((nama) => append('Barang', { nama: nama, jumlah: '1', model: '' }));
  });
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!props.getProperty('OWNER_PASSWORD')) props.setProperty('OWNER_PASSWORD', Utilities.getUuid().slice(0, 13));
  if (!props.getProperty('KOD_KRU')) props.setProperty('KOD_KRU', Utilities.getUuid().slice(0, 8));
  if (!props.getProperty('FOLDER')) props.setProperty('FOLDER', DriveApp.createFolder('Sejenak kru: gambar job').getId());
  Logger.log('Password owner: ' + props.getProperty('OWNER_PASSWORD'));
  Logger.log('Kod jemputan kru: ' + props.getProperty('KOD_KRU'));
}

function doGet() {
  return reply({ ok: true });
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const action = Object.prototype.hasOwnProperty.call(ACTIONS, req.action) ? ACTIONS[req.action] : null;
    if (!action) fail('Permintaan tak dikenali.');
    const who = action.role === 'public' ? null : session(req.token);
    if (action.role === 'owner' && !who.owner) fail('Hanya owner boleh buat ni.');
    if (action.role === 'kru' && who.owner) fail('Login sebagai kru untuk buat ni.');
    if (action.read) return reply(action.run(req.data || {}, who));
    // Satu perubahan pada satu masa, supaya dua orang tak dapat tarikh yang sama.
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      return reply(action.run(req.data || {}, who) || { ok: true });
    } finally {
      SpreadsheetApp.flush();
      lock.releaseLock();
    }
  } catch (err) {
    if (!err.mesra) console.error(err);
    return reply({ error: err.mesra || 'Ada masalah pada sistem. Cuba lagi sekejap.', logout: !!err.logout });
  }
}

const ACTIONS = {
  // ---------- Customer ----------
  dates: {
    role: 'public',
    read: true,
    run: () => ({ penuh: takenDates(), min: addDays(AWAL_HARI), max: addDays(MAX_HARI) }),
  },
  book: {
    role: 'public',
    run: (d) => {
      const pakej = Object.prototype.hasOwnProperty.call(PAKEJ, d.pakej) ? PAKEJ[d.pakej] : fail('Pilih pakej dulu.');
      const phone = cleanPhone(d.phone);
      if (!isDate(d.tarikh) || d.tarikh < addDays(AWAL_HARI) || d.tarikh > addDays(MAX_HARI)) fail('Tarikh ni tak boleh ditempah di sini. WhatsApp kami.');
      if (!isTime(d.mula)) fail('Masa mula tak betul.');
      if (d.setuju !== true) fail('Kena setuju dengan syarat deposit dulu.');
      if (takenDates().indexOf(d.tarikh) >= 0) fail('Maaf, tarikh ni baru je ditempah. Pilih tarikh lain.');
      if (rows('Job').some((j) => j.customer_phone === phone && isHeld(j))) fail('Anda ada satu tempahan yang belum selesai. Bayar deposit yang tu dulu, atau WhatsApp kami.');
      // Had tempahan sejam, supaya spam tak boleh penuhkan calendar.
      const cache = CacheService.getScriptCache();
      const count = Number(cache.get('tempahan') || 0);
      if (count >= 15) fail('Sistem sibuk sekejap. Sila WhatsApp kami.');
      cache.put('tempahan', String(count + 1), 3600);
      const job = {
        id: newId(), tarikh: d.tarikh, mula: d.mula, tamat: addHours(d.mula, pakej.jam), majlis: need(d.majlis, 'Jenis majlis'),
        lokasi: need(d.lokasi, 'Lokasi'), contact: '', pakej: pakej.jam + ' jam', frame: text(d.frame), nota: text(d.nota), status: 'Menunggu',
        customer: need(d.nama, 'Nama'), customer_phone: phone, harga: String(pakej.harga), hold: String(Date.now() + HOLD_JAM * 3600000),
      };
      append('Job', job);
      notify('Tempahan baru: ' + job.tarikh, job.customer + ' (' + phone + ') tempah ' + job.pakej + ' untuk ' + job.majlis + ' di ' + job.lokasi + '. Tunggu resit deposit RM' + pakej.harga * DEPOSIT + '.');
      return viewBooking(job);
    },
  },
  booking: {
    role: 'public',
    read: true,
    run: (d) => viewBooking(bookingById(d.id)),
  },
  receipt: {
    role: 'public',
    run: (d) => {
      const job = bookingById(d.id);
      if (job.status !== 'Menunggu') fail('Tempahan ni tak perlukan resit lagi.');
      const links = parse(job.resit, []);
      if (links.length >= 3) fail('Resit dah diterima. Kami tengah semak.');
      if (!isHeld(job) && takenDates().indexOf(job.tarikh) >= 0) fail('Masa simpanan dah tamat dan tarikh ni dah diambil orang lain. WhatsApp kami.');
      links.push(savePhoto(d.gambar, job.tarikh + ' resit deposit ' + job.customer));
      job.resit = JSON.stringify(links);
      save('Job', job);
      notify('Resit deposit masuk: ' + job.tarikh, job.customer + ' dah upload resit. Check duit betul-betul masuk dalam app bank, lepas tu tekan "Deposit dah masuk" dalam sistem.');
      return viewBooking(job);
    },
  },

  // ---------- Kru ----------
  register: {
    role: 'public',
    run: (d) => {
      throttle('kod', () => d.kod === prop('KOD_KRU'), 'Kod jemputan salah.');
      const phone = cleanPhone(d.phone);
      if (!/^\d{6}$/.test(d.pin || '')) fail('PIN mesti 6 nombor.');
      if (d.setuju !== true) fail('Kena baca dan setuju dengan terms dulu.');
      if (rows('Kru').some((k) => k.phone === phone)) fail('Nombor ni dah berdaftar. Terus login je.');
      const salt = Utilities.getUuid();
      const kru = {
        id: newId(), nama: need(d.nama, 'Nama'), phone: phone, bank: need(d.bank, 'Bank'), akaun: need(d.akaun, 'Nombor akaun'),
        pin: sign(d.pin, salt), salt: salt, setuju: now(), status: 'Aktif',
      };
      append('Kru', kru);
      notify('Kru baru: ' + kru.nama, kru.nama + ' (' + phone + ') dah daftar dan setuju dengan terms.');
      return { token: makeToken(kru.id, salt) };
    },
  },
  login: {
    role: 'public',
    run: (d) => {
      const phone = cleanPhone(d.phone);
      const kru = rows('Kru').find((k) => k.phone === phone);
      throttle('kru' + phone, () => kru && sign(String(d.pin), kru.salt) === kru.pin, 'Nombor phone atau PIN salah.');
      if (kru.status !== 'Aktif') fail('Akaun ni tak aktif. Hubungi owner.');
      return { token: makeToken(kru.id, kru.salt) };
    },
  },
  ownerLogin: {
    role: 'public',
    run: (d) => {
      throttle('owner', () => d.password === prop('OWNER_PASSWORD'), 'Password salah.');
      return { token: makeToken('owner', prop('OWNER_PASSWORD')) };
    },
  },
  home: {
    role: 'any',
    read: true,
    run: (d, who) => {
      const kru = rows('Kru');
      const tasks = rows('Tugasan');
      const reports = rows('Report');
      const jobs = rows('Job')
        .filter((j) => who.owner || (j.status === 'Aktif' && tasks.some((t) => t.job === j.id && t.kru === who.id)))
        .map((j) => viewJob(j, tasks, reports, kru, who))
        .sort((a, b) => (a.tarikh + a.mula).localeCompare(b.tarikh + b.mula));
      return {
        owner: !!who.owner,
        me: who.owner ? null : { id: who.id, nama: who.nama },
        today: now().slice(0, 10),
        jobs: jobs,
        tutup: who.owner ? rows('Tutup').map((t) => t.tarikh) : [],
        barang: rows('Barang').map((b) => ({ nama: b.nama, jumlah: b.jumlah, model: b.model })).filter((b) => b.nama),
        kru: who.owner
          ? kru.map((k) => ({ id: k.id, nama: k.nama, phone: k.phone, bank: k.bank, akaun: k.akaun, setuju: k.setuju, status: k.status }))
          : [],
      };
    },
  },
  answer: {
    role: 'kru',
    run: (d, who) => {
      const task = myTask(d.job, who);
      if (task.dibayar_pada) fail('Job ni dah selesai.');
      task.jawapan = d.boleh === true ? 'Boleh' : 'Tak boleh';
      task.sebab = d.boleh === true ? '' : need(d.sebab, 'Sebab');
      task.jawab_pada = now();
      save('Tugasan', task);
      if (d.boleh !== true) {
        const job = jobById(d.job);
        notify('Kru tak boleh datang: ' + who.nama, who.nama + ' tak boleh pergi ' + job.majlis + ' pada ' + job.tarikh + '. Sebab: ' + task.sebab);
      }
    },
  },
  check: {
    role: 'kru',
    run: (d, who) => {
      if (['gerak', 'setup', 'balik'].indexOf(d.fasa) < 0) fail('Checklist tak dikenali.');
      myTask(d.job, who);
      const job = jobById(d.job);
      const missing = (Array.isArray(d.kurang) ? d.kurang : []).slice(0, 40).map((x) => String(x).slice(0, 80));
      job[d.fasa] = JSON.stringify({ oleh: who.nama, masa: now(), kurang: missing });
      save('Job', job);
      if (missing.length) notify('Checklist tak lengkap: ' + job.majlis, who.nama + ' tanda tak lengkap (' + d.fasa + '): ' + missing.join(', '));
    },
  },
  photo: {
    role: 'kru',
    run: (d, who) => {
      if (['setup', 'kemas', 'resit'].indexOf(d.jenis) < 0) fail('Jenis gambar tak dikenali.');
      myTask(d.job, who);
      const job = jobById(d.job);
      const photos = parse(job.foto, []);
      if (photos.length >= 20) fail('Dah cukup 20 gambar untuk job ni.');
      const url = savePhoto(d.gambar, job.tarikh + ' ' + job.majlis + ' ' + d.jenis + ' ' + (photos.length + 1));
      photos.push({ jenis: d.jenis, url: url, oleh: who.nama });
      job.foto = JSON.stringify(photos);
      save('Job', job);
    },
  },
  report: {
    role: 'kru',
    run: (d, who) => {
      myTask(d.job, who);
      const job = jobById(d.job);
      if (job.tarikh > now().slice(0, 10)) fail('Event ni belum jadi lagi.');
      if (!job.balik) fail('Siapkan checklist barang balik dulu.');
      const claim = Number(d.claim || 0);
      if (!(claim >= 0 && claim <= 1000)) fail('Jumlah claim mesti antara RM0 dan RM1000.');
      const old = rows('Report').find((r) => r.job === job.id);
      if (old && old.kru !== who.id) fail('Report dah dihantar oleh kru lain.');
      if (rows('Tugasan').some((t) => t.job === job.id && t.dibayar_pada)) fail('Upah dah dibayar, report tak boleh diubah.');
      const report = Object.assign(old || {}, {
        job: job.id, kru: who.id, masa: now(), strip: need(d.strip, 'Jumlah strip'), kertas: need(d.kertas, 'Baki kertas'),
        rosak: text(d.rosak), problem: text(d.problem), feedback: text(d.feedback), claim: claim.toFixed(2),
      });
      if (old) save('Report', report);
      else append('Report', report);
      notify('Report masuk: ' + job.majlis, who.nama + ' dah hantar report untuk ' + job.majlis + ' (' + job.tarikh + '). Claim RM' + report.claim + '. Semak dan bayar upah kru.');
    },
  },
  // ---------- Owner ----------
  saveJob: {
    role: 'owner',
    run: (d) => {
      const active = rows('Kru').filter((k) => k.status === 'Aktif').map((k) => k.id);
      const chosen = (Array.isArray(d.kru) ? d.kru : []).filter((id, i, all) => all.indexOf(id) === i);
      const upah = Number(d.upah);
      if (!isDate(d.tarikh)) fail('Tarikh tak betul.');
      if (!isTime(d.mula) || !isTime(d.tamat)) fail('Masa tak betul.');
      if (!(upah >= 0 && upah <= 2000)) fail('Upah tak betul.');
      const job = d.id ? jobById(d.id) : { id: newId(), status: 'Aktif', gerak: '', setup: '', balik: '', foto: '' };
      if (job.status !== 'Aktif') fail('Sahkan deposit dulu sebelum susun kru.');
      const tasks = rows('Tugasan').filter((t) => t.job === job.id);
      const isNew = (id) => !tasks.some((t) => t.kru === id);
      if (!chosen.length) fail('Pilih sekurang-kurangnya seorang kru.');
      if (chosen.some((id) => isNew(id) && active.indexOf(id) < 0)) fail('Ada kru yang tak aktif.');
      if (tasks.some((t) => t.dibayar_pada)) fail('Upah job ni dah dibayar, jadi tak boleh diubah.');
      const moved = d.id && (job.tarikh !== d.tarikh || job.mula !== d.mula);
      Object.assign(job, {
        tarikh: d.tarikh, mula: d.mula, tamat: d.tamat, majlis: need(d.majlis, 'Nama majlis'), lokasi: need(d.lokasi, 'Lokasi'),
        contact: text(d.contact), pakej: text(d.pakej), frame: text(d.frame), nota: text(d.nota),
      });
      if (d.id) save('Job', job);
      else append('Job', job);
      tasks.forEach((t) => {
        if (chosen.indexOf(t.kru) < 0) return;
        t.upah = String(upah);
        // Tarikh atau masa berubah, jadi kru kena confirm semula.
        if (moved) Object.assign(t, { jawapan: '', sebab: '', jawab_pada: '' });
        save('Tugasan', t);
      });
      chosen.filter(isNew).forEach((id) => append('Tugasan', { id: newId(), job: job.id, kru: id, upah: String(upah) }));
      // Padam dari bawah supaya nombor baris lain tak lari.
      tasks.filter((t) => chosen.indexOf(t.kru) < 0).sort((a, b) => b._row - a._row).forEach((t) => tab('Tugasan').deleteRow(t._row));
    },
  },
  cancelJob: {
    role: 'owner',
    run: (d) => {
      const job = jobById(d.job);
      if (rows('Tugasan').some((t) => t.job === job.id && t.dibayar_pada)) fail('Upah job ni dah dibayar, jadi tak boleh dibatalkan.');
      job.status = 'Batal';
      save('Job', job);
    },
  },
  confirmDeposit: {
    role: 'owner',
    run: (d) => {
      const job = jobById(d.job);
      if (job.status !== 'Menunggu') fail('Tempahan ni dah disahkan atau dibatalkan.');
      if (rows('Job').some((j) => j.tarikh === job.tarikh && j.status === 'Aktif')) fail('Dah ada job lain pada tarikh ni.');
      job.status = 'Aktif';
      job.deposit_pada = now();
      save('Job', job);
    },
  },
  confirmBalance: {
    role: 'owner',
    run: (d) => {
      const job = jobById(d.job);
      job.baki_pada = d.masuk === true ? now() : '';
      save('Job', job);
    },
  },
  blockDate: {
    role: 'owner',
    run: (d) => {
      if (!isDate(d.tarikh)) fail('Tarikh tak betul.');
      const old = rows('Tutup').find((t) => t.tarikh === d.tarikh);
      if (d.tutup === true && !old) append('Tutup', { tarikh: d.tarikh, sebab: '' });
      if (d.tutup !== true && old) tab('Tutup').deleteRow(old._row);
    },
  },
  pay: {
    role: 'owner',
    run: (d) => {
      const task = rows('Tugasan').find((t) => t.id === d.tugasan);
      if (!task) fail('Tugasan tak jumpa.');
      if (d.bayar === true && !rows('Report').some((r) => r.job === task.job)) fail('Report belum masuk.');
      if (d.bayar === true && task.dibayar_pada) fail('Upah ni dah ditanda bayar.');
      task.dibayar_pada = d.bayar === true ? now() : '';
      save('Tugasan', task);
    },
  },
  setKru: {
    role: 'owner',
    run: (d) => {
      const kru = kruById(d.kru);
      kru.status = d.aktif === true ? 'Aktif' : 'Tak aktif';
      save('Kru', kru);
    },
  },
  resetPin: {
    role: 'owner',
    run: (d) => {
      const kru = kruById(d.kru);
      const pin = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 10), 16) % 1000000).padStart(6, '0');
      kru.salt = Utilities.getUuid(); // salt baru, jadi semua login lama terus tamat
      kru.pin = sign(pin, kru.salt);
      save('Kru', kru);
      return { pin: pin };
    },
  },
};

// Nama, phone dan lokasi tak dihantar, sebab sesiapa yang ada link boleh buka.
function viewBooking(job) {
  const harga = Number(job.harga) || 0;
  const resit = parse(job.resit, []).length;
  return {
    id: job.id, tarikh: job.tarikh, mula: job.mula, tamat: job.tamat, pakej: job.pakej, harga: harga, deposit: harga * DEPOSIT, resit: resit,
    status: job.status === 'Aktif' ? 'sah' : job.status === 'Batal' ? 'batal' : resit ? 'semak' : isHeld(job) ? 'tunggu' : 'luput',
    hold: Number(job.hold) || 0,
  };
}

/** Tempahan yang tarikhnya masih disimpan walaupun deposit belum disahkan. */
function isHeld(job) {
  return job.status === 'Menunggu' && (parse(job.resit, []).length > 0 || Number(job.hold) > Date.now());
}

// Satu booth, jadi satu event sehari.
function takenDates() {
  const today = now().slice(0, 10);
  const dates = rows('Job').filter((j) => j.status === 'Aktif' || isHeld(j)).map((j) => j.tarikh).concat(rows('Tutup').map((t) => t.tarikh));
  return dates.filter((d, i) => d >= today && dates.indexOf(d) === i).sort();
}

function savePhoto(data, name) {
  if (typeof data !== 'string' || !data || data.length > 5000000) fail('Gambar tak sah atau terlalu besar.');
  const blob = Utilities.newBlob(Utilities.base64Decode(data), 'image/jpeg', name + '.jpg');
  return DriveApp.getFolderById(prop('FOLDER')).createFile(blob).getUrl();
}

function viewJob(job, tasks, reports, kru, who) {
  const report = reports.find((r) => r.job === job.id);
  const photos = parse(job.foto, []);
  return {
    id: job.id, tarikh: job.tarikh, mula: job.mula, tamat: job.tamat, majlis: job.majlis, lokasi: job.lokasi, contact: job.contact,
    pakej: job.pakej, frame: job.frame, nota: job.nota, status: job.status,
    gerak: parse(job.gerak, null), setup: parse(job.setup, null), balik: parse(job.balik, null),
    tempahan: who.owner && job.harga
      ? {
        nama: job.customer, phone: job.customer_phone, harga: Number(job.harga) || 0, deposit: (Number(job.harga) || 0) * DEPOSIT,
        resit: parse(job.resit, []), deposit_pada: job.deposit_pada, baki_pada: job.baki_pada, luput: job.status === 'Menunggu' && !isHeld(job),
      }
      : null,
    // Link gambar hanya untuk owner. Kru cuma perlu tahu berapa yang dah masuk.
    foto: photos.map((p) => (who.owner ? p : { jenis: p.jenis, oleh: p.oleh, url: '' })),
    report: report && {
      kru: report.kru, masa: report.masa, strip: report.strip, kertas: report.kertas, rosak: report.rosak,
      problem: report.problem, feedback: report.feedback, claim: Number(report.claim) || 0,
    },
    tugasan: tasks.filter((t) => t.job === job.id).map((t) => {
      const person = kru.find((k) => k.id === t.kru) || { nama: 'Kru dipadam', phone: '' };
      const mine = who.owner || t.kru === who.id;
      return {
        id: t.id, kru: t.kru, nama: person.nama, phone: person.phone, jawapan: t.jawapan, sebab: mine ? t.sebab : '',
        upah: mine ? Number(t.upah) || 0 : 0,
        claim: mine && report && report.kru === t.kru ? Number(report.claim) || 0 : 0,
        dibayar: mine ? t.dibayar_pada : '',
      };
    }),
  };
}

// ---------- Login ----------

function makeToken(id, key) {
  const body = id + '.' + (Date.now() + SESSION_DAYS * 86400000);
  return body + '.' + sign(body, key);
}

function session(token) {
  const parts = String(token || '').split('.');
  const body = parts[0] + '.' + parts[1];
  if (parts.length === 3 && Number(parts[1]) > Date.now()) {
    if (parts[0] === 'owner') {
      if (parts[2] === sign(body, prop('OWNER_PASSWORD'))) return { owner: true };
    } else {
      const kru = rows('Kru').find((k) => k.id === parts[0]);
      if (kru && kru.status === 'Aktif' && parts[2] === sign(body, kru.salt)) return kru;
    }
  }
  const err = new Error('session');
  err.mesra = 'Sila login semula.';
  err.logout = true;
  throw err;
}

function sign(value, key) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(String(value), prop('SECRET') + key)).replace(/=+$/, '');
}

/** Lepas 5 kali salah, kunci 15 minit. */
function throttle(key, test, message) {
  const cache = CacheService.getScriptCache();
  const tries = Number(cache.get('salah-' + key) || 0);
  if (tries >= 5) fail('Terlalu banyak cubaan. Cuba lagi dalam 15 minit.');
  if (test()) return cache.remove('salah-' + key);
  cache.put('salah-' + key, String(tries + 1), 900);
  fail(message);
}

// ---------- Google Sheet ----------

function tab(name) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
}

function rows(name) {
  const values = tab(name).getDataRange().getDisplayValues();
  return values.slice(1).map((line, i) => {
    const row = { _row: i + 2 };
    TABS[name].forEach((col, c) => (row[col] = line[c] === undefined ? '' : line[c]));
    return row;
  }).filter((row) => row[TABS[name][0]]);
}

// Tanda ' di depan buat Google Sheet simpan sebagai teks biasa. Tanpa tu "012" jadi 12 dan "=..." jadi formula.
function line(name, row) {
  return [TABS[name].map((col) => (row[col] === undefined || row[col] === '' ? '' : "'" + row[col]))];
}

function append(name, row) {
  tab(name).appendRow(line(name, row)[0]);
}

function save(name, row) {
  tab(name).getRange(row._row, 1, 1, TABS[name].length).setValues(line(name, row));
}

function find(name, id, message) {
  return rows(name).find((r) => r.id === id) || fail(message);
}
const jobById = (id) => find('Job', id, 'Job tak jumpa.');
const bookingById = (id) => rows('Job').find((j) => j.id === id && j.harga) || fail('Tempahan tak jumpa.');
const kruById = (id) => find('Kru', id, 'Kru tak jumpa.');

function myTask(jobId, who) {
  if (jobById(jobId).status !== 'Aktif') fail('Job ni dah tak aktif.');
  return rows('Tugasan').find((t) => t.job === jobId && t.kru === who.id) || fail('Job ni bukan untuk anda.');
}

// ---------- Kecil-kecil ----------

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function fail(message) {
  const err = new Error(message);
  err.mesra = message;
  throw err;
}

function notify(subject, body) {
  try {
    MailApp.sendEmail(Session.getEffectiveUser().getEmail(), '[Sejenak] ' + subject, body);
  } catch (err) {
    console.error(err); // email gagal tak patut gagalkan kerja kru
  }
}

const prop = (key) => PropertiesService.getScriptProperties().getProperty(key);
const now = () => Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
const newId = () => Utilities.getUuid().replace(/-/g, '').slice(0, 12);
const addDays = (n) => Utilities.formatDate(new Date(Date.now() + n * 86400000), TZ, 'yyyy-MM-dd');
const addHours = (time, n) => String((Number(time.slice(0, 2)) + n) % 24).padStart(2, '0') + time.slice(2);
const isTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value || '');
const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !isNaN(Date.parse(value));
const text = (value) => String(value === undefined || value === null ? '' : value).trim().slice(0, 500);
const need = (value, label) => text(value) || fail(label + ' kena isi.');

function parse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch (err) {
    return fallback;
  }
}

function cleanPhone(value) {
  const digits = String(value || '').replace(/\D/g, '').replace(/^60/, '0');
  return /^01\d{8,9}$/.test(digits) ? digits : fail('Nombor phone tak betul. Contoh: 0123456789');
}

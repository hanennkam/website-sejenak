export const TERMS = [
  'Upah RM100 seorang untuk setiap event, tak kira 2 jam atau 4 jam. Transport claim ikut resit.',
  'Upah dibayar dalam 24 jam lepas report masuk dan barang cukup.',
  'Client cancel kurang 24 jam sebelum event: kru tetap dapat RM50 seorang.',
  'Barang rosak sebab guna biasa: owner tanggung. Hilang atau rosak sebab cuai: bincang dan kongsi kos.',
  'Barang hanya untuk job Sejenak. Tak boleh pinjam atau sewakan pada orang lain.',
  'Client yang datang melalui Sejenak, termasuk repeat order, mesti melalui owner.',
  'Nak berhenti jadi kru: bagi notis 2 minggu dan siapkan job yang dah confirm.',
];

export const RULES = [
  'Sampai venue 2 jam sebelum booth start.',
  'Test print sekurang-kurangnya 2 strip sebelum tetamu masuk.',
  'Jangan tinggal booth kosong. Rehat ikut turn.',
  'Client minta extra hour, discount atau tukar pakej: call owner dulu, jangan janji apa-apa.',
  'Ada problem lebih 5 minit: call owner terus, jangan tunggu event habis.',
  'Jangan post gambar tetamu di akaun sendiri.',
];

export const SETUP_CHECKS = [
  'Nama dan tarikh pada frame betul',
  'Muka terang dan tajam, tak gelap',
  'Print keluar penuh, tak bergaris',
  'QR buka gambar yang betul',
  'Kertas cukup dan roll spare ada dekat booth',
];

export const GUIDE: { title: string; steps: string[] }[] = [
  { title: 'Rules', steps: RULES },
  {
    title: 'Setup booth',
    steps: [
      'Pilih spot dekat plug, bukan depan pintu atau laluan katering. Outdoor mesti bawah khemah.',
      'Pasang backdrop dulu, pastikan stand stabil dan kain tak berkedut.',
      'Pasang lampu, kemudian kamera pada tripod.',
      'Letak printer atas meja yang rata, jauh dari air dan makanan.',
      'Sambung semua kabel, kemudian baru on power. Tape kabel di lantai.',
      'Buka software, pilih design frame untuk event ni.',
      'Ambil gambar test dengan 1 orang, lepas tu dengan 4 orang.',
      'Print 2 strip dan scan QR guna phone sendiri.',
    ],
  },
  {
    title: 'Masa event',
    steps: [
      'Sambut: "Hi, jom ambil gambar! Free je, strip boleh bawa balik."',
      'Terangkan cepat: "Kita ambil 3 shot, ready tukar pose ya."',
      'Kira kuat-kuat "3, 2, 1!" untuk setiap shot.',
      'Sambil print, tunjuk QR untuk salinan digital.',
      'Bagi strip dan cakap: "Kalau post, tag @sejenakphotobooth ya!"',
      'Queue panjang: ajak orang masuk dalam group. Yang nak ulang, beratur semula di belakang.',
      'Ambil 5 video pendek untuk Instagram. Minta izin dulu.',
      '15 minit sebelum tamat, bagitahu last round dan tutup queue.',
    ],
  },
  {
    title: 'Lepas event',
    steps: [
      'Backup semua gambar. Jangan delete apa-apa dari laptop.',
      'Off printer dan tunggu sejuk sebelum masuk beg.',
      'Dua orang check barang ikut checklist.',
      'Bersihkan spot booth, buang tape dan sampah.',
      'Say thank you pada client sebelum balik.',
      'Simpan barang di tempat kering dan berkunci. Jangan tinggal dalam kereta semalaman.',
    ],
  },
];

export const PROBLEMS = [
  ['Printer jam', 'Off printer, buka cover, keluarkan kertas perlahan-lahan, pasang semula roll, on, test print. Jangan tarik kuat.'],
  ['Printer tak detect', 'Check kabel USB dan power, restart printer, kemudian restart software.'],
  ['Kertas habis', 'Tukar roll spare, test print 1 strip.'],
  ['Printer rosak terus', 'Teruskan ambil gambar dan bagi QR. Catat nama dan nombor tetamu yang nak strip, owner akan bincang dengan client.'],
  ['Kamera tak connect', 'Check kabel dan bateri, off dan on kamera, restart software.'],
  ['Gambar gelap', 'Check lampu on, check setting kamera belum berubah, ambil test shot.'],
  ['QR tak jalan', 'Check internet, tukar ke hotspot phone. Gambar masih selamat dalam laptop.'],
  ['Power trip', 'Cabut semua plug, cari contact person venue, guna plug lain. On satu-satu.'],
  ['Orang marah', 'Minta maaf, dengar dulu, jangan lawan cakap. Call owner.'],
];

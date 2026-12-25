import { useState, type FormEvent } from 'react';
import { clock, longDate, whatsapp } from '../api';
import { progress } from './Crew';
import type { Home, Job, Send, Task } from './types';

interface Props { home: Home; send: Send }
type Tab = 'job' | 'bayar' | 'kru';

const link = () => `${location.origin}/kru/`;
const first = (name: string) => name.split(' ')[0];
const FASA = [['gerak', 'Barang pergi'], ['setup', 'Test booth'], ['balik', 'Barang balik']] as const;

export function Owner({ home, send }: Props) {
  const [tab, setTab] = useState<Tab>('job');
  const [form, setForm] = useState<Job | 'new' | null>(null);
  const live = home.jobs.filter((j) => j.status === 'Aktif');
  const due = live.flatMap((job) => (job.report ? job.tugasan.filter((t) => !t.dibayar).map((task) => ({ job, task })) : []));

  if (form) return <JobForm job={form === 'new' ? null : form} home={home} send={send} onClose={() => setForm(null)} />;

  return (
    <>
      <nav className="tabs">
        <button aria-pressed={tab === 'job'} onClick={() => setTab('job')}>Job</button>
        <button aria-pressed={tab === 'bayar'} onClick={() => setTab('bayar')}>Bayar{due.length > 0 && ` (${due.length})`}</button>
        <button aria-pressed={tab === 'kru'} onClick={() => setTab('kru')}>Kru</button>
      </nav>
      {tab === 'job' && <Jobs home={home} live={live} send={send} onEdit={setForm} />}
      {tab === 'bayar' && <Pay due={due} live={live} home={home} send={send} />}
      {tab === 'kru' && <People home={home} send={send} />}
    </>
  );
}

function Jobs({ home, live, send, onEdit }: Props & { live: Job[]; onEdit: (job: Job | 'new') => void }) {
  const waiting = home.jobs.filter((j) => j.status === 'Menunggu' && !j.tempahan?.luput);
  const open = live.filter((j) => !j.report);
  const done = live.filter((j) => j.report).reverse();
  return (
    <section>
      {waiting.length > 0 && <h1>Tempahan baru</h1>}
      {waiting.map((j) => <Waiting key={j.id} job={j} send={send} />)}
      <h1>Job akan datang</h1>
      <button className="btn" onClick={() => onEdit('new')}>Tambah job sendiri</button>
      {!open.length && <p>Belum ada job yang disahkan.</p>}
      {open.map((j) => <OwnerJob key={j.id} job={j} send={send} onEdit={() => onEdit(j)} />)}
      <h2>Tutup tarikh</h2>
      <p>Tarikh yang ditutup nampak penuh pada customer.</p>
      <form className="inline" onSubmit={(e) => {
        e.preventDefault();
        void send('blockDate', { tarikh: new FormData(e.currentTarget).get('tarikh'), tutup: true });
      }}>
        <input name="tarikh" type="date" required min={home.today} aria-label="Tarikh untuk ditutup" />
        <button className="btn plain">Tutup</button>
      </form>
      {home.tutup.filter((d) => d >= home.today).sort().map((d) => (
        <p key={d}>{longDate(d)} <button className="text" onClick={() => void send('blockDate', { tarikh: d, tutup: false })}>Buka semula</button></p>
      ))}
      {done.length > 0 && <h2>Event selesai</h2>}
      {done.map((j) => <OwnerJob key={j.id} job={j} send={send} onEdit={() => onEdit(j)} />)}
    </section>
  );
}

// Butang yang tak boleh undo kena tekan dua kali.
function Confirm({ label, ask, onYes }: { label: string; ask: string; onYes: () => void }) {
  const [sure, setSure] = useState(false);
  return sure ? (
    <span className="sure">{ask} <button className="text" onClick={onYes}>Ya</button> <button className="text" onClick={() => setSure(false)}>Tak</button></span>
  ) : <button className="text" onClick={() => setSure(true)}>{label}</button>;
}

const Links = ({ urls, label }: { urls: string[]; label: string }) => (
  <>{urls.map((u, i) => <a key={u} href={u} target="_blank" rel="noopener noreferrer">{label} {urls.length > 1 ? i + 1 : ''}</a>)}</>
);

function Waiting({ job, send }: { job: Job; send: Send }) {
  const b = job.tempahan!;
  const paid = b.resit.length > 0;
  return (
    <div className={`job ${paid ? 'todo' : ''}`}>
      <b>{longDate(job.tarikh)}, {clock(job.mula)}</b>
      <span>{b.nama}: {job.majlis} di {job.lokasi}</span>
      <span>{job.pakej}, RM{b.harga}. Deposit RM{b.deposit}</span>
      {job.frame && <span>Frame: {job.frame}</span>}
      {job.nota && <span>Nota: {job.nota}</span>}
      <em>{paid ? 'Resit dah masuk. Check duit dalam app bank dulu.' : 'Tunggu resit deposit'}</em>
      <div className="row">
        <Links urls={b.resit} label="Tengok resit" />
        <button className="btn" onClick={() => void send('confirmDeposit', { job: job.id })}>Deposit dah masuk</button>
        <a href={whatsapp(`Hi ${first(b.nama)}, ni Sejenak Photobooth. Tentang tempahan ${longDate(job.tarikh)}:`, b.phone)}>WhatsApp {b.phone}</a>
        <Confirm label="Tolak" ask="Tolak tempahan ni?" onYes={() => void send('cancelJob', { job: job.id })} />
      </div>
    </div>
  );
}

function OwnerJob({ job, send, onEdit }: { job: Job; send: Send; onEdit: () => void }) {
  const b = job.tempahan;
  const r = job.report;
  const paid = job.tugasan.some((t) => t.dibayar);
  const brief = (t: Task) => whatsapp(
    `Hi ${first(t.nama)}, ada job Sejenak:\n${longDate(job.tarikh)}, ${clock(job.mula)} hingga ${clock(job.tamat)}\n${job.majlis} di ${job.lokasi}\nUpah RM${t.upah}\n\nTengok brief dan confirm di ${link()}`, t.phone);
  return (
    <div className={`job ${job.tugasan.length ? '' : 'todo'}`}>
      <b>{longDate(job.tarikh)}, {clock(job.mula)}</b>
      <span>{b ? `${b.nama}: ` : ''}{job.majlis} di {job.lokasi}</span>
      <em>{!job.tugasan.length ? 'Belum ada kru' : progress(job) || 'Akan datang'}</em>
      {job.tugasan.map((t) => (
        <span key={t.id}>
          {t.nama}: {t.jawapan === 'Tak boleh' ? `tak boleh, ${t.sebab}` : t.jawapan ? 'confirm' : 'belum jawab'}
          {!r && <> <a href={brief(t)}>Hantar brief</a></>}
        </span>
      ))}
      {FASA.map(([key, label]) => {
        const c = job[key];
        return c && <span key={key} className={c.kurang.length ? 'error' : ''}>{label}: {c.kurang.length ? `kurang ${c.kurang.join('; ')}` : 'lengkap'}</span>;
      })}
      {r && (
        <span>
          {r.strip} strip, baki kertas {r.kertas}. Rosak: {r.rosak || 'tiada'}. Problem: {r.problem || 'tiada'}. Feedback: {r.feedback || 'tiada'}.
        </span>
      )}
      <div className="row">
        {(['setup', 'kemas', 'resit'] as const).map((k) => <Links key={k} label={`Gambar ${k}`} urls={job.foto.filter((f) => f.jenis === k).map((f) => f.url)} />)}
      </div>
      {b && (
        <label className="tick">
          <input type="checkbox" checked={!!b.baki_pada} onChange={(e) => void send('confirmBalance', { job: job.id, masuk: e.target.checked })} />
          <span>Baki RM{b.harga - b.deposit} dari customer dah masuk</span>
        </label>
      )}
      <div className="row">
        {!paid && <button className="btn plain" onClick={onEdit}>{job.tugasan.length ? 'Edit' : 'Pilih kru'}</button>}
        {b && !r && <a href={whatsapp(`Hi ${first(b.nama)}, deposit dah diterima dan tarikh ${longDate(job.tarikh)} dah dikunci untuk anda. Boleh bagi nama pada frame, warna tema dan contact person di venue?`, b.phone)}>WhatsApp customer</a>}
        {!r && <Confirm label="Batalkan" ask="Batalkan job ni?" onYes={() => void send('cancelJob', { job: job.id })} />}
      </div>
    </div>
  );
}

function JobForm({ job, home, send, onClose }: Props & { job: Job | null; onClose: () => void }) {
  const [date, setDate] = useState(job?.tarikh ?? '');
  const people = home.kru.filter((k) => k.status === 'Aktif' || job?.tugasan.some((t) => t.kru === k.id));
  const clash = home.jobs.find((j) => j.id !== job?.id && j.tarikh === date && j.status !== 'Batal' && !j.tempahan?.luput);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (await send('saveJob', { ...Object.fromEntries(data), kru: data.getAll('kru'), id: job?.id })) onClose();
  }
  return (
    <section>
      <button className="text" onClick={onClose}>‹ Balik</button>
      <h1>{job ? 'Edit job' : 'Job baru'}</h1>
      <form onSubmit={submit}>
        <label>Tarikh<input name="tarikh" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
        {clash && <p className="error">Dah ada {clash.majlis} pada tarikh ni. Booth ada satu je.</p>}
        <label>Booth mula<input name="mula" type="time" required defaultValue={job?.mula} /></label>
        <label>Tamat<input name="tamat" type="time" required defaultValue={job?.tamat} /></label>
        <label>Majlis<input name="majlis" required defaultValue={job?.majlis} placeholder="Contoh: Majlis kahwin Aina" /></label>
        <label>Lokasi<input name="lokasi" required defaultValue={job?.lokasi} /></label>
        <label>Contact person di venue<input name="contact" defaultValue={job?.contact} placeholder="Nama dan nombor" /></label>
        <label>Pakej<input name="pakej" defaultValue={job?.pakej} placeholder="4 jam" /></label>
        <label>Frame<input name="frame" defaultValue={job?.frame} /></label>
        <label>Nota untuk kru<textarea name="nota" rows={2} defaultValue={job?.nota} /></label>
        <fieldset>
          <legend>Kru</legend>
          {!people.length && <p>Belum ada kru. Hantar kod jemputan pada diorang dulu.</p>}
          {people.map((k) => (
            <label className="tick" key={k.id}>
              <input type="checkbox" name="kru" value={k.id} defaultChecked={job?.tugasan.some((t) => t.kru === k.id)} />
              <span>{k.nama}</span>
            </label>
          ))}
        </fieldset>
        <label>Upah seorang (RM)<input name="upah" type="number" min="0" max="2000" step="1" required defaultValue={job?.tugasan[0]?.upah ?? 100} /></label>
        <button className="btn">Simpan job</button>
      </form>
    </section>
  );
}

function Pay({ due, live, home, send }: Props & { due: { job: Job; task: Task }[]; live: Job[] }) {
  const paid = live.flatMap((job) => job.tugasan.filter((t) => t.dibayar).map((task) => ({ job, task })))
    .sort((a, b) => b.task.dibayar.localeCompare(a.task.dibayar)).slice(0, 20);
  const total = due.reduce((sum, d) => sum + d.task.upah + d.task.claim, 0);
  return (
    <section>
      <h1>{due.length ? `RM${total} perlu dibayar` : 'Semua upah dah dibayar'}</h1>
      {!due.length && <p>Upah keluar di sini bila report event masuk.</p>}
      {due.map(({ job, task }) => {
        const k = home.kru.find((x) => x.id === task.kru);
        const missing = job.balik?.kurang.length;
        return (
          <div className="job" key={task.id}>
            <b className="amount">RM{task.upah + task.claim}</b>
            <span>{task.nama}, untuk {job.majlis} ({longDate(job.tarikh)})</span>
            <span>Upah RM{task.upah}{task.claim > 0 && `, claim RM${task.claim}`}</span>
            {k && <span>{k.bank} <b className="account">{k.akaun}</b> <button className="text" onClick={() => void navigator.clipboard.writeText(k.akaun)}>Salin</button></span>}
            {task.claim > 0 && <div className="row"><Links label="Resit" urls={job.foto.filter((f) => f.jenis === 'resit').map((f) => f.url)} /></div>}
            {missing ? <span className="error">Barang balik kurang: {job.balik!.kurang.join('; ')}</span> : null}
            {job.report?.rosak && <span className="error">Rosak: {job.report.rosak}</span>}
            <button className="btn" onClick={() => void send('pay', { tugasan: task.id, bayar: true })}>Dah transfer</button>
          </div>
        );
      })}
      {paid.length > 0 && <h2>Dah dibayar</h2>}
      {paid.map(({ job, task }) => (
        <p key={task.id}>
          RM{task.upah + task.claim} kepada {task.nama}, {job.majlis}. {task.dibayar}{' '}
          <a href={whatsapp(`Hi ${first(task.nama)}, upah RM${task.upah + task.claim} untuk ${job.majlis} dah ditransfer. Terima kasih!`, task.phone)}>Bagitahu kru</a>{' '}
          <button className="text" onClick={() => void send('pay', { tugasan: task.id, bayar: false })}>Undo</button>
        </p>
      ))}
    </section>
  );
}

function People({ home, send }: Props) {
  const [pin, setPin] = useState<Record<string, string>>({});
  return (
    <section>
      <h1>Kru</h1>
      <p>Untuk tambah kru, hantar link <b>{link()}</b> dan kod jemputan. Diorang isi sendiri nama, nombor dan akaun bank.</p>
      {!home.kru.length && <p>Belum ada yang daftar.</p>}
      {home.kru.map((k) => (
        <div className="job" key={k.id}>
          <b>{k.nama}</b>
          <span><a href={whatsapp('', k.phone)}>{k.phone}</a></span>
          <span>{k.bank} {k.akaun}</span>
          <span>Setuju terms pada {k.setuju}</span>
          <em>{k.status}</em>
          {pin[k.id] && <span>PIN baru: <b>{pin[k.id]}</b>. Hantar pada {first(k.nama)} sekarang, lepas ni tak keluar lagi.</span>}
          <div className="row">
            <Confirm label="Reset PIN" ask="PIN lama akan mati. Teruskan?" onYes={async () => {
              const res = await send<{ pin: string }>('resetPin', { kru: k.id });
              if (res) setPin({ ...pin, [k.id]: res.pin });
            }} />
            <button className="text" onClick={() => void send('setKru', { kru: k.id, aktif: k.status !== 'Aktif' })}>{k.status === 'Aktif' ? 'Berhentikan' : 'Aktifkan semula'}</button>
          </div>
        </div>
      ))}
    </section>
  );
}

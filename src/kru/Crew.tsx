import { useState, type FormEvent } from 'react';
import { clock, longDate, photoData, whatsapp } from '../api';
import { WHATSAPP, WHATSAPP_LABEL } from '../site';
import { GUIDE, PROBLEMS, SETUP_CHECKS, TERMS } from './sop';
import type { Check, Home, Job, Photo, Send } from './types';

interface Props { home: Home; send: Send }

const mine = (job: Job, home: Home) => job.tugasan.find((t) => t.kru === home.me!.id)!;

export function progress(job: Job) {
  if (job.report) return 'Report dah masuk';
  if (job.setup) return 'Booth ready';
  if (job.gerak) return 'Barang dah check';
  return '';
}

export function Crew({ home, send }: Props) {
  const [tab, setTab] = useState<'job' | 'sop'>('job');
  const [open, setOpen] = useState('');
  const job = home.jobs.find((j) => j.id === open);

  if (job) return <JobPage key={job.id} job={job} home={home} send={send} onBack={() => setOpen('')} />;

  const active = home.jobs.filter((j) => !mine(j, home).dibayar);
  const paid = home.jobs.filter((j) => mine(j, home).dibayar).reverse();

  return (
    <>
      <nav className="tabs">
        <button aria-pressed={tab === 'job'} onClick={() => setTab('job')}>Job saya</button>
        <button aria-pressed={tab === 'sop'} onClick={() => setTab('sop')}>SOP</button>
      </nav>
      {tab === 'sop' ? <Sop /> : (
        <section>
          <h1>Hi {home.me!.nama.split(' ')[0]}</h1>
          {!active.length && <p>Belum ada job. Owner akan WhatsApp bila ada yang baru.</p>}
          {active.map((j) => <JobCard key={j.id} job={j} home={home} onOpen={() => setOpen(j.id)} />)}
          {paid.length > 0 && (
            <>
              <h2>Dah dibayar</h2>
              {paid.map((j) => <JobCard key={j.id} job={j} home={home} onOpen={() => setOpen(j.id)} />)}
            </>
          )}
        </section>
      )}
    </>
  );
}

function JobCard({ job, home, onOpen }: { job: Job; home: Home; onOpen: () => void }) {
  const task = mine(job, home);
  const total = task.upah + task.claim;
  const status = task.dibayar ? `RM${total} dibayar` : task.jawapan === 'Tak boleh' ? 'Anda tak boleh datang'
    : !task.jawapan ? 'Perlu confirm' : progress(job) || 'Dah confirm';
  return (
    <button className={`job ${task.jawapan || task.dibayar ? '' : 'todo'}`} onClick={onOpen}>
      <b>{longDate(job.tarikh)}</b>
      <span>{job.majlis}, {clock(job.mula)}</span>
      <span>{job.lokasi}</span>
      <em>{status}</em>
    </button>
  );
}

function JobPage({ job, home, send, onBack }: Props & { job: Job; onBack: () => void }) {
  const task = mine(job, home);
  const partner = job.tugasan.filter((t) => t.kru !== task.kru);
  const [declining, setDeclining] = useState(false);
  const ready = task.jawapan === 'Boleh';
  const items = home.barang.map((b) => [b.nama, b.jumlah && b.jumlah !== '1' ? `x${b.jumlah}` : '', b.model].filter(Boolean).join(', '));

  return (
    <section>
      <button className="text" onClick={onBack}>‹ Semua job</button>
      <h1>{job.majlis}</h1>
      <p className="when">{longDate(job.tarikh)}</p>
      <ol className="times">
        <li><b>{clock(job.mula, -120)}</b>Sampai venue</li>
        <li><b>{clock(job.mula, -30)}</b>Booth ready</li>
        <li><b>{clock(job.mula)}</b>Start</li>
        <li><b>{clock(job.tamat)}</b>Tamat</li>
      </ol>
      <dl>
        <dt>Lokasi</dt>
        <dd><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.lokasi)}`} target="_blank" rel="noopener noreferrer">{job.lokasi}</a></dd>
        {job.contact && <><dt>Contact di venue</dt><dd>{job.contact}</dd></>}
        {job.frame && <><dt>Frame</dt><dd>{job.frame}</dd></>}
        {job.nota && <><dt>Nota</dt><dd>{job.nota}</dd></>}
        {partner.map((p) => <div key={p.id}><dt>Partner</dt><dd>{p.nama}, <a href={whatsapp('', p.phone)}>{p.phone}</a></dd></div>)}
        <dt>Upah</dt><dd>RM{task.upah}{task.claim > 0 && ` + claim RM${task.claim}`}{task.dibayar && `, dibayar ${task.dibayar}`}</dd>
      </dl>

      {!task.dibayar && !job.report && (!ready || declining) && (
        <div className="step">
          <h2>Boleh datang?</h2>
          {!declining ? (
            <div className="row">
              <button className="btn" onClick={() => void send('answer', { job: job.id, boleh: true })}>Boleh, confirm</button>
              {!task.jawapan && <button className="btn plain" onClick={() => setDeclining(true)}>Tak boleh</button>}
            </div>
          ) : (
            <form onSubmit={async (e) => {
              e.preventDefault();
              const sebab = new FormData(e.currentTarget).get('sebab');
              if (await send('answer', { job: job.id, boleh: false, sebab })) setDeclining(false);
            }}>
              <label>Sebab<input name="sebab" required maxLength={200} /></label>
              <div className="row">
                <button className="btn">Hantar pada owner</button>
                <button type="button" className="text" onClick={() => setDeclining(false)}>Batal</button>
              </div>
            </form>
          )}
        </div>
      )}

      {ready && !declining && (
        <>
          <Checklist title="Sebelum gerak: check barang" job={job} fasa="gerak" items={items} done={job.gerak} send={send} locked={!!job.report} />
          <Checklist title="Lepas setup: test booth" job={job} fasa="setup" items={SETUP_CHECKS} done={job.setup} send={send} locked={!!job.report}>
            <Upload job={job} jenis="setup" label="Tambah gambar booth siap" send={send} />
          </Checklist>
          <Checklist title="Sebelum balik: check barang" job={job} fasa="balik" items={items} done={job.balik} send={send} locked={!!job.report}>
            <Upload job={job} jenis="kemas" label="Tambah gambar lepas kemas" send={send} />
          </Checklist>
          <ReportStep job={job} home={home} send={send} />
          {!job.gerak && <button className="text" onClick={() => setDeclining(true)}>Tak jadi datang</button>}
        </>
      )}
    </section>
  );
}

interface ChecklistProps {
  title: string; job: Job; fasa: 'gerak' | 'setup' | 'balik'; items: string[]; done: Check | null; send: Send; locked: boolean;
  children?: React.ReactNode;
}

function Checklist({ title, job, fasa, items, done, send, locked, children }: ChecklistProps) {
  const key = `sejenak-${job.id}-${fasa}`;
  // Tick disimpan dalam phone, jadi tak hilang kalau page tertutup separuh jalan.
  const [ticks, setTicks] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? '[]');
    } catch {
      return [];
    }
  });
  const [redo, setRedo] = useState(false);
  const missing = items.filter((i) => !ticks.includes(i));

  function toggle(item: string) {
    const next = ticks.includes(item) ? ticks.filter((t) => t !== item) : [...ticks, item];
    setTicks(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Mod private: tick kekal selagi page terbuka
    }
  }

  return (
    <div className="step">
      <h2>{title}</h2>
      {done && !redo ? (
        <>
          <p className={done.kurang.length ? 'error' : 'good'}>
            {done.kurang.length ? `Kurang: ${done.kurang.join('; ')}` : 'Lengkap'} ({done.oleh.split(' ')[0]}, {clock(done.masa.slice(11))})
          </p>
          {!locked && <button className="text" onClick={() => setRedo(true)}>Check semula</button>}
        </>
      ) : (
        <>
          {items.map((item) => (
            <label className="tick" key={item}>
              <input type="checkbox" checked={ticks.includes(item)} onChange={() => toggle(item)} />
              <span>{item}</span>
            </label>
          ))}
          <button className={`btn ${missing.length ? 'plain' : ''}`} onClick={async () => {
            if (await send('check', { job: job.id, fasa, kurang: missing })) setRedo(false);
          }}>
            {missing.length ? `Hantar, ${missing.length} belum lengkap` : 'Semua lengkap'}
          </button>
        </>
      )}
      {!locked && children}
    </div>
  );
}

function Upload({ job, jenis, label, send }: { job: Job; jenis: Photo['jenis']; label: string; send: Send }) {
  const [state, setState] = useState('');
  const count = job.foto.filter((f) => f.jenis === jenis).length;
  return (
    <div className="upload">
      <label className="btn plain file">
        {state === 'busy' ? 'Menghantar...' : label}
        <input type="file" accept="image/*" disabled={state === 'busy'} onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          setState('busy');
          try {
            await send('photo', { job: job.id, jenis, gambar: await photoData(file) });
            setState('');
          } catch (err) {
            setState((err as Error).message);
          }
        }} />
      </label>
      <span>{count ? `${count} gambar masuk` : ''}</span>
      {state && state !== 'busy' && <p className="error">{state}</p>}
    </div>
  );
}

function ReportStep({ job, home, send }: Props & { job: Job }) {
  const [edit, setEdit] = useState(false);
  const r = job.report;
  const task = mine(job, home);

  if (r && !edit) {
    return (
      <div className="step">
        <h2>Report</h2>
        <p className="good">{task.dibayar ? `Upah dibayar pada ${task.dibayar}` : 'Report dah dihantar. Owner akan semak dan bayar dalam 24 jam.'}</p>
        {r.kru === task.kru && !task.dibayar && <button className="text" onClick={() => setEdit(true)}>Betulkan report</button>}
      </div>
    );
  }
  if (job.tarikh > home.today) return null;
  if (!job.balik) return <div className="step"><h2>Report</h2><p>Siapkan checklist barang balik dulu, lepas tu report boleh diisi.</p></div>;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (await send('report', { ...Object.fromEntries(new FormData(e.currentTarget)), job: job.id })) setEdit(false);
  }
  return (
    <div className="step">
      <h2>Report</h2>
      <p>Seorang je perlu isi. Upah dibayar lepas report ni masuk.</p>
      <Upload job={job} jenis="resit" label="Tambah resit claim" send={send} />
      <form onSubmit={submit}>
        <label>Anggaran jumlah strip<input name="strip" required inputMode="numeric" defaultValue={r?.strip} /></label>
        <label>Baki kertas<input name="kertas" required placeholder="Contoh: separuh roll" defaultValue={r?.kertas} /></label>
        <label>Claim transport, tol dan parking (RM)<input name="claim" type="number" min="0" max="1000" step="0.01" inputMode="decimal" defaultValue={r?.claim ?? 0} /></label>
        <label>Barang rosak atau hilang<input name="rosak" placeholder="Kosongkan kalau tiada" defaultValue={r?.rosak} /></label>
        <label>Problem masa event<textarea name="problem" rows={2} defaultValue={r?.problem} /></label>
        <label>Feedback client<textarea name="feedback" rows={2} defaultValue={r?.feedback} /></label>
        <button className="btn">Hantar report</button>
      </form>
    </div>
  );
}

function Sop() {
  return (
    <section>
      <h1>SOP</h1>
      <p>Problem lebih 5 minit? <a href={whatsapp('')}>WhatsApp owner</a> atau call <a href={`tel:+${WHATSAPP}`}>{WHATSAPP_LABEL}</a>.</p>
      <h2>Kalau ada problem</h2>
      {PROBLEMS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Cara kerja</h2>
      {[...GUIDE, { title: 'Terms kru', steps: TERMS }].map((g) => (
        <details key={g.title}><summary>{g.title}</summary><ol>{g.steps.map((s) => <li key={s}>{s}</li>)}</ol></details>
      ))}
    </section>
  );
}

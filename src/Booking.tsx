import { useEffect, useState, type FormEvent } from 'react';
import { call, clock, longDate, photoData, whatsapp } from './api';
import { Calendar } from './Calendar';
import { API, DEPOSIT, EVENT_TYPES, OPEN_FROM, PACKAGES, PAYMENT, WEEKEND_ONLY } from './site';

interface BookingProps {
  packageId: string;
  onPackage: (id: string) => void;
  frame: string;
}

interface Dates {
  penuh: string[];
  min: string;
  max: string;
}

interface Reservation {
  id: string;
  tarikh: string;
  mula: string;
  tamat: string;
  pakej: string;
  harga: number;
  deposit: number;
  resit: number;
  status: 'tunggu' | 'semak' | 'sah' | 'luput' | 'batal';
  hold: number;
}

const SAVED = 'sejenak-tempahan';
const message = (e: unknown) => (e as Error).message;

// Tempahan diingat dalam phone customer, dan dalam link supaya boleh dibuka di tempat lain.
function savedId() {
  try {
    return new URLSearchParams(location.search).get('tempahan') ?? localStorage.getItem(SAVED) ?? '';
  } catch {
    return '';
  }
}

function remember(id: string) {
  try {
    if (id) localStorage.setItem(SAVED, id);
    else localStorage.removeItem(SAVED);
  } catch {
    // Mod private: link masih berfungsi
  }
  history.replaceState(null, '', id ? `?tempahan=${id}#tempah` : `${location.pathname}#tempah`);
}

export function Booking(props: BookingProps) {
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [dates, setDates] = useState<Dates | null>(null);
  const [error, setError] = useState(API ? '' : 'offline');

  const loadDates = () => call<Dates>('dates').then(setDates);

  useEffect(() => {
    if (!API) return;
    const id = savedId();
    if (id) call<Reservation>('booking', { id }).then(setReservation).catch(() => undefined);
    loadDates().catch((e) => setError(message(e)));
  }, []);

  if (reservation) {
    return (
      <Payment
        booking={reservation}
        onChange={setReservation}
        onNew={() => {
          remember('');
          setReservation(null);
          void loadDates().catch(() => undefined);
        }}
      />
    );
  }
  if (error) {
    return (
      <div className="panel">
        <h3>Semak tarikh di WhatsApp</h3>
        <p>Calendar tak dapat dibuka sekarang. Hantar tarikh dan lokasi majlis anda, kami akan reply.</p>
        <a className="btn" href={whatsapp('Hi Sejenak, saya nak semak tarikh untuk photobooth.')}>Buka WhatsApp</a>
      </div>
    );
  }
  if (!dates) return <div className="panel" role="status"><p>Sekejap, tengah semak tarikh kosong...</p></div>;
  return (
    <BookingForm
      {...props}
      dates={dates}
      onBooked={(r) => {
        remember(r.id);
        setReservation(r);
      }}
      onStale={() => void loadDates().catch(() => undefined)}
    />
  );
}

interface FormProps extends BookingProps {
  dates: Dates;
  onBooked: (r: Reservation) => void;
  onStale: () => void;
}

function BookingForm({ packageId, onPackage, frame, dates, onBooked, onStale }: FormProps) {
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const early = OPEN_FROM > dates.min;
  const pkg = PACKAGES.find((p) => p.id === packageId) ?? PACKAGES[0];

  // Orang lain mungkin dah ambil tarikh ni masa borang tengah diisi.
  useEffect(() => {
    if (dates.penuh.includes(date)) setDate('');
  }, [dates, date]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    if (!date) {
      setError('Pilih tarikh dalam calendar dulu.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      onBooked(await call<Reservation>('book', { ...form, setuju: form.setuju === 'on', tarikh: date, pakej: pkg.id, frame }));
    } catch (err) {
      setError(message(err));
      setBusy(false);
      onStale();
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <div className="wide">
        <h3>{date ? longDate(date) : 'Pilih tarikh'}</h3>
        {early && <p>Tempahan dibuka untuk majlis mulai {longDate(OPEN_FROM)}.</p>}
        {WEEKEND_ONLY && <p>Sabtu dan Ahad sahaja.</p>}
        <Calendar taken={dates.penuh} min={early ? OPEN_FROM : dates.min} max={dates.max} weekendOnly={WEEKEND_ONLY} value={date} onPick={setDate} />
      </div>
      <fieldset>
        <legend>Pakej</legend>
        <div className="pick">
          {PACKAGES.map((p) => (
            <label key={p.id}>
              <input type="radio" checked={p.id === pkg.id} onChange={() => onPackage(p.id)} />
              <span>{p.hours} jam, RM{p.price}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        Nama
        <input name="nama" required maxLength={80} autoComplete="name" />
      </label>
      <label>
        Nombor WhatsApp
        <input name="phone" required type="tel" autoComplete="tel" placeholder="0123456789" />
      </label>
      <label>
        Jenis majlis
        <select name="majlis">
          {EVENT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        Booth mula pukul
        <input name="mula" type="time" required />
      </label>
      <label className="wide">
        Lokasi (Klang Valley sahaja)
        <input name="lokasi" required maxLength={200} placeholder="Nama dewan dan bandar" />
      </label>
      <p className="wide note">
        Majlis di Ipoh atau luar Klang Valley ada caj transport. <a href={whatsapp('Hi Sejenak, majlis saya di luar Klang Valley. Boleh bagi sebut harga?')}>WhatsApp dulu</a> sebelum tempah.
      </p>
      <label className="wide">
        Nota (kalau ada)
        <textarea name="nota" rows={2} maxLength={500} />
      </label>
      <label className="wide agree">
        <input name="setuju" type="checkbox" required />
        <span>Saya faham deposit tidak dikembalikan, dan tarikh hanya sah selepas deposit disahkan.</span>
      </label>
      <div className="wide send">
        <p>
          Deposit sekarang: <b>RM{pkg.price * DEPOSIT}</b>
        </p>
        <button className="btn" disabled={busy}>{busy ? 'Menyimpan tarikh...' : 'Simpan tarikh ni'}</button>
      </div>
      <p className="wide error" role="alert">{error}</p>
    </form>
  );
}

const TITLE: Record<Reservation['status'], string> = {
  tunggu: 'Tarikh disimpan untuk anda',
  semak: 'Resit diterima, kami tengah semak',
  sah: 'Tempahan anda dah sah',
  luput: 'Masa simpanan dah tamat',
  batal: 'Tempahan ni dibatalkan',
};

function Payment({ booking: b, onChange, onNew }: { booking: Reservation; onChange: (r: Reservation) => void; onNew: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const hold = new Date(b.hold);

  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onChange(await call<Reservation>('receipt', { id: b.id, gambar: await photoData(file) }));
    } catch (e) {
      setError(message(e));
    }
    setBusy(false);
  }

  return (
    <div className="panel pay">
      <h3>{TITLE[b.status]}</h3>
      <p>
        {longDate(b.tarikh)}, {clock(b.mula)} hingga {clock(b.tamat)}. Pakej {b.pakej}, RM{b.harga}.
      </p>
      {b.status === 'tunggu' && (
        <>
          <p className="amount">RM{b.deposit}</p>
          {PAYMENT.qr ? (
            <>
              <img src={PAYMENT.qr} alt={`DuitNow QR ${PAYMENT.name}`} />
              <p>Nama penerima: <b>{PAYMENT.name}</b>. Scan guna app bank, atau screenshot QR ni kalau anda guna phone yang sama.</p>
            </>
          ) : (
            <a className="btn" href={whatsapp(`Hi Sejenak, saya dah simpan tarikh ${longDate(b.tarikh)}. Boleh bagi QR untuk deposit RM${b.deposit}?`)}>
              Minta QR di WhatsApp
            </a>
          )}
          <p>
            Upload resit sebelum <b>{hold.getDate()}/{hold.getMonth() + 1}, {clock(`${hold.getHours()}:${hold.getMinutes()}`)}</b>. Lepas tu tarikh ni dibuka semula.
          </p>
          <label className="btn file">
            {busy ? 'Menghantar resit...' : 'Upload resit'}
            <input type="file" accept="image/*" disabled={busy} onChange={(e) => void upload(e.target.files?.[0])} />
          </label>
        </>
      )}
      {b.status === 'semak' && <p>Tarikh ni dah dikunci untuk anda. Kami akan WhatsApp bila bayaran disahkan, dan status di sini pun akan berubah.</p>}
      {b.status === 'sah' && <p>Deposit diterima. Baki RM{b.harga - b.deposit} dibayar sebelum atau pada hari majlis. Kami akan WhatsApp untuk design frame.</p>}
      <p className="error" role="alert">{error}</p>
      <div className="row">
        <a href={whatsapp(`Hi Sejenak, saya nak tanya tentang tempahan ${longDate(b.tarikh)}.`)}>Tanya di WhatsApp</a>
        <button type="button" className="link" onClick={onNew}>Tempah tarikh lain</button>
      </div>
    </div>
  );
}

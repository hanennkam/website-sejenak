import { useState, type FormEvent } from 'react';
import { DEPOSIT, EVENT_TYPES, INSTAGRAM, PACKAGES, WHATSAPP } from './site';

interface BookingProps {
  packageId: string;
  onPackage: (id: string) => void;
  frame: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// 2027-03-20 -> 20/3/2027
const readable = (iso: string) => iso.split('-').reverse().map(Number).join('/');

export function Booking({ packageId, onPackage, frame }: BookingProps) {
  const [form, setForm] = useState({ name: '', date: '', type: EVENT_TYPES[0], place: '', notes: '' });
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const pkg = PACKAGES.find((p) => p.id === packageId) ?? PACKAGES[0];
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm({ ...form, [key]: e.target.value });
    setMessage('');
  };

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = [
      'Hi Sejenak, saya nak semak tarikh untuk photobooth.',
      '',
      `Nama: ${form.name.trim()}`,
      `Tarikh: ${readable(form.date)}`,
      `Majlis: ${form.type}`,
      `Lokasi: ${form.place.trim()}`,
      `Pakej: ${pkg.hours} jam (RM${pkg.price})`,
      `Frame: ${frame}`,
      ...(form.notes.trim() ? [`Nota: ${form.notes.trim()}`] : []),
    ].join('\n');

    if (WHATSAPP) {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      return;
    }
    setMessage(text);
    void copy(text);
  }

  return (
    <form onSubmit={submit}>
      <fieldset>
        <legend>Pakej</legend>
        <div className="pick">
          {PACKAGES.map((p) => (
            <label key={p.id}>
              <input
                type="radio"
                name="package"
                value={p.id}
                checked={p.id === pkg.id}
                onChange={() => {
                  onPackage(p.id);
                  setMessage('');
                }}
              />
              <span>{p.hours} jam, RM{p.price}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        Nama
        <input id="name" required autoComplete="name" value={form.name} onChange={set('name')} />
      </label>
      <label>
        Tarikh majlis
        <input id="date" type="date" required min={today()} value={form.date} onChange={set('date')} />
      </label>
      <label>
        Jenis majlis
        <select id="type" value={form.type} onChange={set('type')}>
          {EVENT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        Lokasi
        <input id="place" required placeholder="Nama dewan dan bandar" value={form.place} onChange={set('place')} />
      </label>
      <label className="wide">
        Nota (kalau ada)
        <textarea id="notes" rows={2} value={form.notes} onChange={set('notes')} />
      </label>
      <div className="wide send">
        <p>
          Deposit untuk kunci tarikh: <b>RM{pkg.price * DEPOSIT}</b>
        </p>
        <button className="btn">{WHATSAPP ? 'Hantar di WhatsApp' : 'Siapkan mesej'}</button>
      </div>
      <div className="wide" role="status">
        {message && (
          <div className="ready">
            <p>
              {copied
                ? 'Mesej dah disalin. Buka Instagram dan paste dalam DM kami.'
                : 'Salin mesej ni, lepas tu hantar dalam DM Instagram kami.'}
            </p>
            <pre>{message}</pre>
            <a className="btn" href={`https://ig.me/m/${INSTAGRAM}`} target="_blank" rel="noopener noreferrer">
              Buka Instagram DM
            </a>
          </div>
        )}
      </div>
    </form>
  );
}

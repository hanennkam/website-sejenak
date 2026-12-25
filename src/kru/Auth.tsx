import { useState, type FormEvent } from 'react';
import { call } from '../api';
import { TERMS } from './sop';

type Mode = 'login' | 'register' | 'ownerLogin';
const TABS: [Mode, string][] = [['login', 'Kru login'], ['register', 'Daftar kru'], ['ownerLogin', 'Owner']];

export function Auth({ onLogin }: { onLogin: (token: string) => void }) {
  const [mode, setMode] = useState<Mode>('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    try {
      onLogin((await call<{ token: string }>(mode, { ...data, setuju: data.setuju === 'on' })).token);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const pin = { type: 'password', inputMode: 'numeric', pattern: '[0-9]{6}', maxLength: 6, required: true, title: '6 nombor' } as const;

  return (
    <section className="auth">
      <h1>{mode === 'register' ? 'Join kru Sejenak' : 'Kru Sejenak'}</h1>
      <div className="tabs">
        {TABS.map(([id, label]) => (
          <button key={id} aria-pressed={mode === id} onClick={() => { setMode(id); setError(''); }}>{label}</button>
        ))}
      </div>
      <form key={mode} onSubmit={submit}>
        {mode === 'ownerLogin' ? (
          <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        ) : (
          <>
            {mode === 'register' && (
              <>
                <label>Kod jemputan dari owner<input name="kod" required autoComplete="off" /></label>
                <label>Nama penuh<input name="nama" required maxLength={80} autoComplete="name" /></label>
              </>
            )}
            <label>Nombor phone<input name="phone" type="tel" required autoComplete="tel" placeholder="0123456789" /></label>
            {mode === 'register' && (
              <>
                <label>Bank<input name="bank" required maxLength={60} placeholder="Contoh: Maybank" /></label>
                <label>Nombor akaun, untuk terima upah<input name="akaun" required inputMode="numeric" maxLength={30} /></label>
              </>
            )}
            <label>
              {mode === 'register' ? 'Buat PIN 6 nombor' : 'PIN'}
              <input name="pin" {...pin} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} />
            </label>
            {mode === 'register' && (
              <>
                <h2>Terms kru</h2>
                <ul className="terms">{TERMS.map((t) => <li key={t}>{t}</li>)}</ul>
                <label className="tick"><input type="checkbox" name="setuju" required /><span>Saya dah baca dan setuju</span></label>
              </>
            )}
          </>
        )}
        <button className="btn" disabled={busy}>{busy ? 'Sekejap...' : mode === 'register' ? 'Daftar' : 'Login'}</button>
        <p className="error" role="alert">{error}</p>
        {mode === 'login' && <p className="hint">Lupa PIN? Minta owner reset.</p>}
      </form>
    </section>
  );
}

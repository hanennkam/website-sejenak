import { useCallback, useEffect, useState } from 'react';
import { ApiError, call } from '../api';
import { API } from '../site';
import { Auth } from './Auth';
import { Crew } from './Crew';
import { Owner } from './Owner';
import type { Home, Send } from './types';

const KEY = 'sejenak-kru';
const stored = () => {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
};

export function App() {
  const [token, setToken] = useState(stored);
  const [home, setHome] = useState<Home | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const login = (next: string) => {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Mod private: kena login semula lain kali
    }
    setHome(null);
    setError('');
    setToken(next);
  };

  const failed = useCallback((e: unknown) => {
    setError((e as Error).message);
    if (e instanceof ApiError && e.logout) login('');
  }, []);

  const load = useCallback(async () => setHome(await call<Home>('home', {}, token)), [token]);

  useEffect(() => {
    if (token) load().catch(failed);
  }, [token, load, failed]);

  const send: Send = async <T,>(action: string, data: object = {}) => {
    setBusy(true);
    setError('');
    try {
      const result = await call<T>(action, data, token);
      await load();
      return result;
    } catch (e) {
      failed(e);
      return null;
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <header>
        <img src="/logo.svg" alt="Sejenak Photobooth" width={1146} height={648} />
        {token && (
          <div>
            <button className="text" disabled={busy} onClick={() => load().catch(failed)}>Refresh</button>
            <button className="text" onClick={() => login('')}>Logout</button>
          </div>
        )}
      </header>
      {error && (
        <p className="toast" role="alert">
          {error} <button className="text" onClick={() => setError('')}>Tutup</button>
        </p>
      )}
      <main aria-busy={busy} className={busy ? 'busy' : ''}>
        {!API ? (
          <section><h1>Sistem belum disambung</h1><p>Owner perlu siapkan langkah dalam apps-script/README.md dulu.</p></section>
        ) : !token ? (
          <Auth onLogin={login} />
        ) : !home ? (
          <section role="status"><p>Sekejap, tengah ambil data...</p></section>
        ) : home.owner ? (
          <Owner home={home} send={send} />
        ) : (
          <Crew home={home} send={send} />
        )}
      </main>
    </>
  );
}

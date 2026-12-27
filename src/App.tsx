import { useState } from 'react';
import { Booking } from './Booking';
import { Strip } from './Strip';
import { DEPOSIT, FAQ, INCLUDED, INSTAGRAM, PACKAGES, PHOTOS, STEPS, THEMES, WHATSAPP, WHATSAPP_LABEL } from './site';

const photo = (name: string) => `/photos/${name}.jpg`;
const instagram = `https://www.instagram.com/${INSTAGRAM}/`;

export function App() {
  const [packageId, setPackageId] = useState(PACKAGES[1].id);
  const [theme, setTheme] = useState(THEMES[0]);
  const [names, setNames] = useState('Aina & Hakim');
  const [edited, setEdited] = useState(false);

  const frame = edited && names.trim() ? `${theme.name}, tulisan "${names.trim()}"` : theme.name;

  return (
    <>
      <svg width="0" height="0" aria-hidden="true" className="defs">
        <clipPath id="cloud" clipPathUnits="objectBoundingBox">
          <path d="M.5 .06C.62 .06 .66 0 .8 0C.93 0 1 .08 1 .2C1 .34 .95 .38 .95 .5C.95 .62 1 .66 1 .8C1 .92 .93 1 .8 1C.66 1 .62 .94 .5 .94C.38 .94 .34 1 .2 1C.07 1 0 .92 0 .8C0 .66 .05 .62 .05 .5C.05 .38 0 .34 0 .2C0 .08 .07 0 .2 0C.34 0 .38 .06 .5 .06Z" />
        </clipPath>
      </svg>

      <header>
        <a href="#top" className="logo">
          <img src="/logo.svg" alt="Sejenak Photobooth" width={1146} height={648} />
        </a>
        <nav>
          <a href="#pakej">Pakej</a>
          <a href="#gambar">Gambar</a>
          <a href="#soalan">Soalan</a>
          <a href="#tempah" className="btn small">Semak tarikh</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="words">
            <h1 className="sticker">
              <span>Photobooth</span> <span>untuk majlis</span> <span>anda</span>
            </h1>
            <p>
              Sewa Sejenak Photobooth untuk majlis kahwin, rumah terbuka dan event syarikat di Klang Valley. Tetamu
              posing, strip terus dicetak dan dibawa balik.
            </p>
            <div className="row">
              <a href="#tempah" className="btn">Semak tarikh</a>
              <a href="#pakej" className="plain">Dari RM{PACKAGES[0].price} untuk {PACKAGES[0].hours} jam</a>
            </div>
          </div>
          <div className="strips" role="img" aria-label="Tiga strip photobooth Sejenak dengan gambar tetamu">
            <Strip className="s1" bg="#17141f" ink="#f9b5ee" photos={[photo('post7_couple'), photo('post5_two_girls'), photo('post8_trio')]} />
            <Strip className="s2" bg="#b3201c" ink="#ffe3a8" photos={[photo('post1_group'), photo('post6_fan_strips'), photo('post4_crowd')]} />
            <Strip className="s3" bg="#f9b5ee" ink="#3a1030" photos={[photo('post3_holding_strips'), photo('post8_trio'), photo('post7_couple')]} />
          </div>
        </section>

        <section className="maker">
          <div className="preview">
            <Strip
              bg={theme.bg}
              ink={theme.ink}
              text={names.trim() || 'Nama majlis'}
              photos={[photo('post6_fan_strips'), photo('post1_group'), photo('post8_trio')]}
            />
          </div>
          <div>
            <h2>Cuba design strip anda</h2>
            <p>Pilih warna dan tulis nama majlis. Pilihan ni akan masuk sekali dalam tempahan anda.</p>
            <fieldset>
              <legend>Warna</legend>
              <div className="swatches">
                {THEMES.map((t) => (
                  <label key={t.id}>
                    <input type="radio" name="theme" checked={t.id === theme.id} onChange={() => setTheme(t)} />
                    <i style={{ background: t.bg }} />
                    {t.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <label>
              Nama atau tajuk majlis (ini contoh, tukar je)
              <input
                id="names"
                maxLength={28}
                value={names}
                onChange={(e) => {
                  setNames(e.target.value);
                  setEdited(true);
                }}
              />
            </label>
          </div>
        </section>

        <section className="packages" id="pakej">
          <h2>Dua pakej sewa photobooth, isi yang sama</h2>
          <div className="prices">
            {PACKAGES.map((p) => (
              <article key={p.id}>
                <h3>{p.hours} jam</h3>
                <p className="price">RM{p.price}</p>
                <p>{p.fit}</p>
                <p>Deposit RM{p.price * DEPOSIT}</p>
                <a href="#tempah" className="btn" onClick={() => setPackageId(p.id)}>Pilih {p.hours} jam</a>
              </article>
            ))}
            <div className="included">
              <h3>Semua dapat</h3>
              <ul>
                {INCLUDED.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="gallery" id="gambar">
          <div className="top">
            <h2 className="sticker">
              <span>Pasar Gadis 3.0</span>
            </h2>
            <p>
              Tiga hari booth kami di UMPSA. Lagi banyak gambar di{' '}
              <a href={instagram} target="_blank" rel="noopener noreferrer">@{INSTAGRAM}</a>.
            </p>
          </div>
          <div className="reel" tabIndex={0} role="group" aria-label="Gambar dari Pasar Gadis 3.0">
            {PHOTOS.map((p) => (
              <img key={p.src} src={p.src} alt={p.alt} width={512} height={640} loading="lazy" />
            ))}
          </div>
        </section>

        <section className="how" id="soalan">
          <div>
            <h2>Cara tempah</h2>
            <ol>
              {STEPS.map((s) => (
                <li key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2>Soalan biasa</h2>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="book" id="tempah">
          <div>
            <h2 className="sticker">
              <span>Tarikh anda</span> <span>masih kosong?</span>
            </h2>
            <p>Tarikh yang bergaris dah diambil orang. Pilih yang kosong, bayar deposit, siap.</p>
          </div>
          <Booking packageId={packageId} onPackage={setPackageId} frame={frame} />
        </section>
      </main>

      <footer>
        <img src="/logo.svg" alt="" width={1146} height={648} />
        <p>Klang Valley, dan Ipoh atas permintaan</p>
        <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">WhatsApp {WHATSAPP_LABEL}</a>
        <a href={instagram} target="_blank" rel="noopener noreferrer">Instagram @{INSTAGRAM}</a>
      </footer>
    </>
  );
}

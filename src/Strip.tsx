import type { CSSProperties } from 'react';

interface StripProps {
  photos: string[];
  bg: string;
  ink: string;
  text?: string;
  className?: string;
}

// Strip 3 gambar, ikut rupa strip sebenar Sejenak: jalur halus dan bingkai bentuk awan.
export function Strip({ photos, bg, ink, text = 'Sejenak Photobooth', className = '' }: StripProps) {
  return (
    <div className={`strip ${className}`} style={{ '--strip': bg, '--strip-ink': ink } as CSSProperties}>
      {photos.map((src) => (
        <div className="cut" key={src}>
          <img src={src} alt="" width={512} height={640} />
        </div>
      ))}
      <p>{text}</p>
    </div>
  );
}

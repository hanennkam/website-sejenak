import { useState } from 'react';
import { longDate, monthName } from './api';

interface CalendarProps {
  taken: string[];
  min: string;
  max: string;
  weekendOnly: boolean;
  value: string;
  onPick: (date: string) => void;
}

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export function Calendar({ taken, min, max, weekendOnly, value, onPick }: CalendarProps) {
  const [view, setView] = useState(() => {
    const [y, m] = (value || min).split('-').map(Number);
    return new Date(y, m - 1, 1);
  });
  const y = view.getFullYear();
  const m = view.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const blanks = (view.getDay() + 6) % 7; // minggu mula hari Isnin

  return (
    <div className="calendar">
      <div className="month">
        <button type="button" aria-label="Bulan sebelum" disabled={iso(y, m, 1) <= min} onClick={() => setView(new Date(y, m - 1, 1))}>
          ‹
        </button>
        <b aria-live="polite">{monthName(y, m)}</b>
        <button type="button" aria-label="Bulan seterusnya" disabled={iso(y, m, days) >= max} onClick={() => setView(new Date(y, m + 1, 1))}>
          ›
        </button>
      </div>
      <div className="days">
        {['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'].map((d) => (
          <span key={d} aria-hidden="true">{d}</span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = iso(y, m, i + 1);
          const closed = weekendOnly && new Date(y, m, i + 1).getDay() % 6 !== 0;
          const full = !closed && taken.includes(date);
          return (
            <button
              type="button"
              key={date}
              style={i ? undefined : { gridColumnStart: blanks + 1 }}
              className={full ? 'full' : ''}
              disabled={full || closed || date < min || date > max}
              aria-pressed={date === value}
              aria-label={longDate(date) + (full ? ', dah ditempah' : '')}
              onClick={() => onPick(date)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="key"><i className="full">20</i> Dah ditempah</p>
    </div>
  );
}

import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { cx } from '@/lib/format';
import s from './Marquee.module.css';

/**
 * Scrolling ticker of services. It moves for longer than 5 seconds, so it has a
 * pause/play button (WCAG 2.2.2) and stays still for people who prefer reduced motion.
 * The list is given to screen readers once.
 */
export function Marquee({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);
  const row = (hidden: boolean) => (
    <ul className={s.row} aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <li key={`${t}-${i}`}>
          <span className={s.dot} aria-hidden="true" />
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cx(s.marquee, paused && s.paused)}>
      <div className={s.track}>
        {row(false)}
        {row(true)}
      </div>
      <button type="button" className={s.toggle} onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        <span className="visually-hidden">Pause scrolling list of services</span>
      </button>
    </div>
  );
}

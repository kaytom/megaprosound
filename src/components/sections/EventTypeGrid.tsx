import type { EventType } from '@/types/api';
import { Icon } from '../ui/Icon';
import { Media } from '../ui/Media';
import s from './EventTypeGrid.module.css';

/**
 * Photo cards for the kinds of events we provide sound for. The photos are
 * illustrative (free stock images), so the note underneath says so; real
 * Mega Prosound photos live in the Events Gallery.
 */
export function EventTypeGrid({ items }: { items: EventType[] }) {
  return (
    <>
      <ul className={s.grid}>
        {items.map((e) => (
          <li key={e.title} className={s.card}>
            <div className={s.photo}>
              <Media image={e.image} icon={e.icon} ratio="3 / 2" />
              <span className={s.icon} aria-hidden="true">
                <Icon name={e.icon} size={20} />
              </span>
            </div>
            <div className={s.body}>
              <h3 className={s.title}>{e.title}</h3>
              <p className={s.text}>{e.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className={s.note}>Photos show the kinds of events we provide sound for. See our own events in the Events Gallery.</p>
    </>
  );
}

import type { Feature } from '@/types/api';
import { cx } from '@/lib/format';
import { Icon } from '../ui/Icon';
import s from './FeatureGrid.module.css';

/** Icon + title + text tiles. Used for event types and "why us". */
export function FeatureGrid({
  items,
  tone = 'light',
  columns = 3,
}: {
  items: Feature[];
  tone?: 'light' | 'dark';
  columns?: 3 | 4;
}) {
  return (
    <ul className={cx(s.grid, s[tone], columns === 4 && s.four)}>
      {items.map((f) => (
        <li key={f.title} className={s.item}>
          <span className={s.icon}>
            <Icon name={f.icon} size={26} />
          </span>
          <h3 className={s.title}>{f.title}</h3>
          <p className={s.text}>{f.text}</p>
        </li>
      ))}
    </ul>
  );
}

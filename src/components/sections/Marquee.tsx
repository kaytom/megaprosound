import s from './Marquee.module.css';

/** Scrolling ticker of services. Decorative; the list is also given to screen readers once. */
export function Marquee({ items }: { items: string[] }) {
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
    <div className={s.marquee}>
      <div className={s.track}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

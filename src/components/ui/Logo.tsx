import { Link } from 'react-router-dom';
import { cx } from '@/lib/format';
import s from './Logo.module.css';

export function Logo({ tone = 'light', className }: { tone?: 'light' | 'dark'; className?: string }) {
  return (
    <Link to="/" className={cx(s.logo, s[tone], className)} aria-label="Mega Prosound — home">
      <img className={s.mark} src="/images/logo.png" alt="" width={56} height={56} decoding="async" />
      <span className={s.words} aria-hidden="true">
        <span className={s.name}>Mega Prosound</span>
        <span className={s.sub}>Pro Audio • Live Events</span>
      </span>
    </Link>
  );
}

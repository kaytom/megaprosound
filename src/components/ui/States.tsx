import { AlertTriangle, SearchX, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { API_MODE } from '@/api/config';
import { cx } from '@/lib/format';
import { Button } from './Button';
import s from './States.module.css';

export function Skeleton({ height = 16, width = '100%', radius = 6, className }: {
  height?: number | string;
  width?: number | string;
  radius?: number;
  className?: string;
}) {
  return <span className={cx(s.skeleton, className)} style={{ height, width, borderRadius: radius }} aria-hidden="true" />;
}

export function CardSkeletons({ count = 6 }: { count?: number }) {
  return (
    <div className={s.cardGrid} role="status" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={s.card}>
          <Skeleton height={0} className={s.media} radius={10} />
          <Skeleton height={18} width="70%" />
          <Skeleton height={14} />
          <Skeleton height={14} width="55%" />
        </div>
      ))}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className={s.pageLoader} role="status" aria-live="polite">
      <span className={s.bars} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="visually-hidden">Loading…</span>
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'Something went wrong' }: {
  error?: Error;
  onRetry?: () => void;
  title?: string;
}) {
  return (
    <div className={s.state} role="alert">
      <AlertTriangle size={32} aria-hidden="true" />
      <h2 className={s.stateTitle}>{title}</h2>
      <p>{error?.message ?? 'We could not load this content.'} Please try again, or call us.</p>
      {onRetry && (
        <Button variant="dark" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, icon: Icon = SearchX, children }: { title: string; icon?: LucideIcon; children?: ReactNode }) {
  return (
    <div className={s.state}>
      <Icon size={32} aria-hidden="true" />
      <h2 className={s.stateTitle}>{title}</h2>
      {children}
    </div>
  );
}

/** Small label shown on stub content while running against mock data. */
export function SampleTag() {
  if (API_MODE !== 'mock') return null;
  return <span className={s.sample}>Sample content</span>;
}

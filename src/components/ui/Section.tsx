import type { ReactNode } from 'react';
import { cx } from '@/lib/format';
import s from './Section.module.css';

type Tone = 'paper' | 'white' | 'dark' | 'darker';

export function Section({
  tone = 'paper',
  id,
  className,
  children,
  narrow,
  labelledBy,
}: {
  tone?: Tone;
  id?: string;
  className?: string;
  children: ReactNode;
  narrow?: boolean;
  labelledBy?: string;
}) {
  return (
    <section id={id} className={cx(s.section, s[tone], className)} aria-labelledby={labelledBy}>
      <div className={cx('container', narrow && s.narrow)}>{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  id,
  action,
  as: Tag = 'h2',
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  id?: string;
  action?: ReactNode;
  as?: 'h1' | 'h2';
}) {
  return (
    <div className={cx(s.heading, align === 'center' && s.center, action ? s.withAction : undefined)}>
      <div className={s.headingText}>
        {eyebrow && (
          <p className={s.eyebrow}>
            <span className={s.meter} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            {eyebrow}
          </p>
        )}
        <Tag id={id} className={s.title}>
          {title}
        </Tag>
        {subtitle && <p className={s.subtitle}>{subtitle}</p>}
      </div>
      {action && <div className={s.action}>{action}</div>}
    </div>
  );
}

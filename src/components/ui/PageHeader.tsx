import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import s from './PageHeader.module.css';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className={s.crumbs}>
      <ol>
        {items.map((c, i) => (
          <li key={`${c.label}-${i}`}>
            {c.href && i < items.length - 1 ? <Link to={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            {i < items.length - 1 && <ChevronRight size={14} aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({
  title,
  intro,
  crumbs,
  eyebrow,
  children,
  image,
}: {
  title: string;
  intro?: string;
  crumbs?: Crumb[];
  eyebrow?: string;
  children?: ReactNode;
  image?: string;
}) {
  return (
    <header className={s.header}>
      {image && <div className={s.bg} style={{ backgroundImage: `url(${image})` }} aria-hidden="true" />}
      <div className={s.grid} aria-hidden="true" />
      <div className={`container ${s.inner}`}>
        {crumbs && <Breadcrumbs items={[{ label: 'Home', href: '/' }, ...crumbs]} />}
        {eyebrow && <p className={s.eyebrow}>{eyebrow}</p>}
        <h1 className={s.title}>{title}</h1>
        {intro && <p className={s.intro}>{intro}</p>}
        {children}
      </div>
    </header>
  );
}

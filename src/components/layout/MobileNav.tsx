import { ChevronDown, Mail, Phone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { cx } from '@/lib/format';
import type { Cta, NavItem, SiteSettings } from '@/types/api';
import { ButtonLink } from '../ui/Button';
import { SOCIAL_LABEL, SocialIcon } from '../ui/SocialIcon';
import s from './MobileNav.module.css';
import { EmailText } from '../ui/EmailText';

export function MobileNav({
  open,
  onClose,
  items,
  cta,
  site,
}: {
  open: boolean;
  onClose: () => void;
  items: NavItem[];
  cta: Cta;
  site: SiteSettings | undefined;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Lock page scroll, close on Escape, keep focus inside the panel
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('no-scroll');
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>('a, button')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !panel) return;
      const f = panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <div className={cx(s.root, open && s.open)} aria-hidden={!open}>
      <div className={s.backdrop} onClick={onClose} />
      <div
        id="mobile-nav"
        ref={panelRef}
        className={s.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <nav aria-label="Mobile">
          <ul className={s.list}>
            {items.map((item) => {
              if (!item.groups) {
                return (
                  <li key={item.label}>
                    <NavLink to={item.href} end={item.href === '/'} className={({ isActive }: { isActive: boolean }) => cx(s.link, isActive && s.active)}>
                      {item.label}
                    </NavLink>
                  </li>
                );
              }
              const isOpen = expanded === item.label;
              const id = `m-${item.label.toLowerCase()}`;
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    className={s.link}
                    aria-expanded={isOpen}
                    aria-controls={id}
                    onClick={() => setExpanded(isOpen ? null : item.label)}
                   
                  >
                    {item.label}
                    <ChevronDown size={20} aria-hidden="true" className={cx(s.chev, isOpen && s.chevOpen)} />
                  </button>
                  <div id={id} className={s.sub} hidden={!isOpen}>
                    <Link to={item.href} className={s.subAll}>
                      All {item.label.toLowerCase()} →
                    </Link>
                    {item.groups.map((g) => (
                      <div key={g.label} className={s.group}>
                        {item.groups!.length > 1 && (
                          <Link to={g.href} className={s.groupTitle}>
                            {g.label}
                          </Link>
                        )}
                        <ul>
                          {g.children.map((c) => (
                            <li key={c.href}>
                              <Link to={c.href} className={s.subLink}>
                                {c.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={s.foot}>
          <ButtonLink href={cta.href} block size="lg">
            {cta.label}
          </ButtonLink>
          {site && (
            <div className={s.contact}>
              <a href={`tel:${site.phone.e164}`}>
                <Phone size={18} aria-hidden="true" /> {site.phone.display}
              </a>
              <a href={`mailto:${site.email}`}>
                <Mail size={18} aria-hidden="true" /> <EmailText email={site.email} />
              </a>
              <div className={s.socials}>
                {site.socials.map((so) => (
                  <a key={so.platform} href={so.url} target="_blank" rel="noopener noreferrer" aria-label={`${SOCIAL_LABEL[so.platform]} ${so.handle} (opens in a new tab)`}>
                    <SocialIcon platform={so.platform} size={20} />
                    {so.platform === 'instagram' && <span>{so.handle}</span>}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

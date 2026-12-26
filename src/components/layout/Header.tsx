import { ChevronDown, Mail, Menu, Phone, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSite } from '@/context/SiteContext';
import { cx } from '@/lib/format';
import type { NavItem } from '@/types/api';
import { ButtonLink } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';
import { SOCIAL_LABEL, SocialIcon } from '../ui/SocialIcon';
import { MobileNav } from './MobileNav';
import s from './Header.module.css';

function isActive(item: NavItem, pathname: string) {
  if (item.href === '/') return pathname === '/';
  if (pathname.startsWith(item.href)) return true;
  // "Hire" stays highlighted on product pages
  return item.href === '/hire' && pathname.startsWith('/equipment');
}

export function Header() {
  const { site, navigation } = useSite();
  const { pathname, search } = useLocation();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  // Closing the mobile menu (Esc or backdrop) returns focus to the menu button
  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    requestAnimationFrame(() => burgerRef.current?.focus());
  }, []);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Publish header height for sticky offsets elsewhere
  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() =>
      document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close menus on navigation
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname, search]);

  // Escape and outside click close the mega menu
  useEffect(() => {
    if (!openMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Put focus back on the menu's button before the panel (and the link inside it) is hidden
      const header = headerRef.current;
      if (header && header.contains(document.activeElement)) {
        header.querySelector<HTMLButtonElement>('nav button[aria-expanded="true"]')?.focus();
      }
      setOpenMenu(null);
    };
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [openMenu]);

  const hoverOpen = useCallback((label: string) => {
    window.clearTimeout(closeTimer.current);
    setOpenMenu(label);
  }, []);
  const hoverClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 180);
  }, []);

  const primary = navigation?.primary ?? [];
  const cta = navigation?.headerCta ?? { label: 'Get a Quote', href: '/quote' };

  return (
    <header ref={headerRef} className={cx(s.header, scrolled && s.scrolled)}>
      <div className={s.topbar}>
        <div className={`container ${s.topbarInner}`}>
          <p className={s.area}>{site?.serviceArea ?? ' '}</p>
          <div className={s.topLinks}>
            {site && (
              <>
                <a href={`tel:${site.phone.e164}`}>
                  <Phone size={14} aria-hidden="true" />
                  {site.phone.display}
                </a>
                <a href={`mailto:${site.email}`} className={s.hideSm}>
                  <Mail size={14} aria-hidden="true" />
                  {site.email}
                </a>
                <span className={s.socials}>
                  {site.socials.map((so) => (
                    <a key={so.platform} href={so.url} target="_blank" rel="noopener noreferrer" aria-label={`${SOCIAL_LABEL[so.platform]} (opens in a new tab)`}>
                      <SocialIcon platform={so.platform} size={15} />
                    </a>
                  ))}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className={s.bar}>
        <div className={`container ${s.barInner}`}>
          <Logo />

          <nav className={s.nav} aria-label="Main">
            <ul className={s.navList}>
              {primary.map((item) => {
                const active = isActive(item, pathname);
                if (!item.groups) {
                  return (
                    <li key={item.label}>
                      <NavLink to={item.href} end={item.href === '/'} className={cx(s.navLink, active && s.active)}>
                        {item.label}
                      </NavLink>
                    </li>
                  );
                }
                const open = openMenu === item.label;
                const panelId = `mega-${item.label.toLowerCase()}`;
                const wide = item.groups.length > 1;
                return (
                  <li
                    key={item.label}
                    className={wide ? s.hasMega : s.hasMenu}
                    // Hover opening is for mouse users only; touch and pen use the tap toggle
                    onPointerEnter={(e) => e.pointerType === 'mouse' && hoverOpen(item.label)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && hoverClose()}
                  >
                    <button
                      type="button"
                      className={cx(s.navLink, active && s.active, open && s.open)}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenMenu(open ? null : item.label)}
                    >
                      {item.label}
                      <ChevronDown size={16} aria-hidden="true" className={s.chev} />
                    </button>
                    <div id={panelId} className={cx(s.mega, wide && s.megaWide, open && s.megaOpen)} hidden={!open}>
                      <div className={cx(s.megaGrid, wide ? s.cols4 : s.cols1)}>
                        {item.groups.map((g) => (
                          <div key={g.label} className={s.megaGroup}>
                            <Link to={g.href} className={s.megaHeading}>
                              {g.label}
                            </Link>
                            <ul className={cx(!wide && s.richList)}>
                              {g.children.map((c) => (
                                <li key={c.href}>
                                  <Link to={c.href} className={cx(s.megaLink, c.icon && s.rich)}>
                                    {c.icon && (
                                      <span className={s.megaIcon}>
                                        <Icon name={c.icon} size={20} />
                                      </span>
                                    )}
                                    <span>
                                      <span className={s.megaLabel}>{c.label}</span>
                                      {c.description && <span className={s.megaDesc}>{c.description}</span>}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      {item.footerLinks && (
                        <div className={s.megaFoot}>
                          {item.footerLinks.map((f) => (
                            <Link key={f.href} to={f.href}>
                              {f.label} →
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={s.actions}>
            <ButtonLink href={cta.href} size="sm" className={s.cta}>
              {cta.label}
            </ButtonLink>
            <button
              ref={burgerRef}
              type="button"
              className={s.burger}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      <MobileNav open={mobileOpen} onClose={closeMobile} items={primary} cta={cta} site={site} />
    </header>
  );
}

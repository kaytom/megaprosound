import { Phone } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useSite } from '@/context/SiteContext';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { PageLoader } from '../ui/States';
import { Footer } from './Footer';
import { Header } from './Header';
import s from './Layout.module.css';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Thumb-friendly call / quote bar on phones */
function MobileActionBar() {
  const { site } = useSite();
  if (!site) return null;
  return (
    <nav className={s.actionBar} aria-label="Call or get a quote">
      <a href={`tel:${site.phone.e164}`} className={s.call}>
        <Phone size={18} aria-hidden="true" /> Call us
      </a>
      <Link to="/quote" className={s.quote}>
        Get a quote
      </Link>
    </nav>
  );
}

export function Layout() {
  const [main, setMain] = useState<HTMLElement | null>(null);
  useScrollReveal(main);
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollToTop />
      <Header />
      <main id="main" ref={setMain} tabIndex={-1} className={s.main}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <MobileActionBar />
    </>
  );
}

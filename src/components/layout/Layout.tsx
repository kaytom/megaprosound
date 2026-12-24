import { Check, Phone } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useQuote } from '@/context/QuoteContext';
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

/** Toast shown when an item is added to the quote list */
function QuoteToast() {
  const { lastAdded, count } = useQuote();
  return (
    <div className={s.toastWrap} aria-live="polite">
      {lastAdded && (
        <div className={s.toast}>
          <Check size={18} aria-hidden="true" />
          <span>
            <strong>{lastAdded}</strong> added to your quote list.
          </span>
          <Link to="/quote">View list ({count})</Link>
        </div>
      )}
    </div>
  );
}

/** Thumb-friendly call / quote bar on phones */
function MobileActionBar() {
  const { site } = useSite();
  const { count } = useQuote();
  if (!site) return null;
  return (
    <div className={s.actionBar}>
      <a href={`tel:${site.phone.e164}`} className={s.call}>
        <Phone size={18} aria-hidden="true" /> Call us
      </a>
      <Link to="/quote" className={s.quote}>
        Get a quote{count > 0 ? ` (${count})` : ''}
      </Link>
    </div>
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
      <QuoteToast />
      <MobileActionBar />
    </>
  );
}

import { useEffect } from 'react';

// ─── Scroll reveal ───────────────────────────────────────────────────────────
// Fades and lifts content blocks into view as the visitor scrolls. Works on
// content that arrives later from the API (watched with a MutationObserver),
// does nothing for people who prefer reduced motion, and leaves everything
// visible if IntersectionObserver is missing.

const SELECTOR = [
  'main section > .container > *',
  'main section > .container > ul > li',
  'main section > .container > div > ul > li',
].join(',');

export function useScrollReveal(root: HTMLElement | null) {
  useEffect(() => {
    if (!root || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    const scan = () => {
      root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (el.dataset.reveal) return;
        el.dataset.reveal = '1';
        // Stagger siblings in a grid a little
        const idx = Array.prototype.indexOf.call(el.parentElement?.children ?? [], el);
        el.style.setProperty('--reveal-delay', `${Math.min(idx, 6) * 70}ms`);
        // Anything already on screen shows immediately
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          el.classList.add('is-visible');
        } else {
          io.observe(el);
        }
      });
    };

    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, [root]);
}

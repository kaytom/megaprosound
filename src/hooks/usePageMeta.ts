import { useEffect } from 'react';
import { SITE_URL } from '@/api/config';

const SUFFIX = 'Mega Prosound';

function setMeta(selector: string, attr: string, value: string) {
  const el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (el) el.setAttribute(attr, value);
}

/** Updates <title>, description and canonical URL for the current page. */
export function usePageMeta(title: string | undefined, description?: string, path?: string) {
  useEffect(() => {
    if (!title) return;
    document.title = title === SUFFIX ? title : `${title} | ${SUFFIX}`;
    if (description) {
      setMeta('meta[name="description"]', 'content', description);
      setMeta('meta[property="og:description"]', 'content', description);
    }
    setMeta('meta[property="og:title"]', 'content', document.title);
    const url = `${SITE_URL}${path ?? window.location.pathname}`;
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);
  }, [title, description, path]);
}

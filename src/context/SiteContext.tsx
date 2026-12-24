import { createContext, useContext, type ReactNode } from 'react';
import { api } from '@/api/endpoints';
import { useApi } from '@/hooks/useApi';
import type { Navigation, SiteSettings } from '@/types/api';

// Site settings and navigation are needed by the header and footer on every
// page, so they are loaded once here and shared.

interface SiteContextValue {
  site: SiteSettings | undefined;
  navigation: Navigation | undefined;
  loading: boolean;
  error: Error | undefined;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const site = useApi('site', (s) => api.getSiteSettings({ signal: s }));
  const nav = useApi('navigation', (s) => api.getNavigation({ signal: s }));
  return (
    <SiteContext.Provider
      value={{
        site: site.data,
        navigation: nav.data,
        loading: site.loading || nav.loading,
        error: site.error ?? nav.error,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside <SiteProvider>');
  return ctx;
}

/** "Call +44 …" call-to-action built from the site settings. */
export function usePhoneCta() {
  const { site } = useSite();
  return site ? { label: `Call ${site.phone.display}`, href: `tel:${site.phone.e164}` } : undefined;
}

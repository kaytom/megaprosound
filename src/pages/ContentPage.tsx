import { useLocation } from 'react-router-dom';
import { api } from '@/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { ErrorState, PageLoader } from '@/components/ui/States';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatDate } from '@/lib/format';
import NotFoundPage from './NotFoundPage';
import p from './pages.module.css';

/** Generic CMS-style page (privacy policy, terms of hire…), keyed by URL slug. */
export default function ContentPage() {
  const slug = useLocation().pathname.replace(/^\/|\/$/g, '');
  const page = useApi(`page:${slug}`, (sig) => api.getPage(slug, { signal: sig }));
  usePageMeta(page.data?.title, page.data?.intro);

  if (page.error && (page.error as { status?: number }).status === 404) return <NotFoundPage />;
  if (page.error) return <ErrorState error={page.error} onRetry={page.reload} />;
  if (!page.data) return <PageLoader />;
  const d = page.data;

  return (
    <>
      <PageHeader title={d.title} intro={d.intro} crumbs={[{ label: d.title }]}>
        {d.updatedAt && <p className={p.updated}>Last updated {formatDate(d.updatedAt)}</p>}
      </PageHeader>
      <Section tone="white" narrow>
        <div className={p.prose}>
          {d.sections.map((sec) => (
            <section key={sec.heading}>
              <h2>{sec.heading}</h2>
              {sec.body.map((para) => (
                <p key={para.slice(0, 24)}>{para}</p>
              ))}
              {sec.bullets && (
                <ul>
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}

import { ButtonLink } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function NotFoundPage() {
  usePageMeta('Page not found');
  return (
    <PageHeader title="Feedback! That page isn't here." intro="The page may have moved, or the link might be mistyped. Try one of these instead." crumbs={[{ label: 'Not found' }]}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '2rem' }}>
        <ButtonLink href="/">Go to the homepage</ButtonLink>
        <ButtonLink href="/hire" variant="ghost">
          Browse hire equipment
        </ButtonLink>
      </div>
    </PageHeader>
  );
}

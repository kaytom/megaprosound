import { ClipboardList, Minus, Plus, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { ButtonLink } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { useQuote } from '@/context/QuoteContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import p from './pages.module.css';
import s from './QuotePage.module.css';

export default function QuotePage() {
  const { lines, setQuantity, remove, count } = useQuote();
  const [params] = useSearchParams();
  usePageMeta('Request a Quote', 'Send us your equipment list and event details for a tailored hire quote.');

  return (
    <>
      <PageHeader
        title="Request a quote"
        intro="Add equipment as you browse, or just describe your event — we'll recommend the right setup and send an itemised quote."
        crumbs={[{ label: 'Quote' }]}
      />
      <Section tone="paper">
        <div className={p.split}>
          <div className={p.panel}>
            <h2 className={p.panelTitle}>Your event</h2>
            <EnquiryForm topic={params.get('topic')} />
          </div>

          <aside className={`${p.sticky} ${s.list}`} aria-labelledby="ql-title">
            <div className={s.listHead}>
              <h2 id="ql-title" className={s.listTitle}>
                <ClipboardList size={22} aria-hidden="true" /> Quote list
              </h2>
              <span className={s.badge}>
                {count} item{count === 1 ? '' : 's'}
              </span>
            </div>
            {lines.length === 0 ? (
              <div className={s.empty}>
                <p>Your list is empty. That's fine — describe your event in the form and we'll suggest the kit.</p>
                <ButtonLink href="/hire" variant="dark" size="sm">
                  Browse equipment
                </ButtonLink>
              </div>
            ) : (
              <ul className={s.lines}>
                {lines.map((l) => (
                  <li key={l.productSlug} className={s.line}>
                    <Link to={`/equipment/${l.productSlug}`} className={s.name}>
                      {l.name}
                    </Link>
                    <div className={s.controls}>
                      <div className={s.qty} role="group" aria-label={`Quantity of ${l.name}`}>
                        <button type="button" onClick={() => setQuantity(l.productSlug, l.quantity - 1)} aria-label={`Remove one ${l.name}`}>
                          <Minus size={16} aria-hidden="true" />
                        </button>
                        <output>{l.quantity}</output>
                        <button type="button" onClick={() => setQuantity(l.productSlug, l.quantity + 1)} aria-label={`Add one ${l.name}`}>
                          <Plus size={16} aria-hidden="true" />
                        </button>
                      </div>
                      <button type="button" className={s.remove} onClick={() => remove(l.productSlug)} aria-label={`Remove ${l.name} from quote`}>
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {lines.length > 0 && (
              <Link to="/hire" className={s.more}>
                + Add more equipment
              </Link>
            )}
          </aside>
        </div>
      </Section>
    </>
  );
}

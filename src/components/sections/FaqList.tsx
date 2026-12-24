import { Plus } from 'lucide-react';
import type { Faq } from '@/types/api';
import s from './FaqList.module.css';

/** Native <details> accordion: accessible and works without JavaScript state. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className={s.list}>
      {faqs.map((f) => (
        <details key={f.id} className={s.item}>
          <summary className={s.q}>
            <span>{f.question}</span>
            <Plus size={22} aria-hidden="true" className={s.icon} />
          </summary>
          <p className={s.a}>{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

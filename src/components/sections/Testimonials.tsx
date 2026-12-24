import { Quote } from 'lucide-react';
import { api } from '@/api/endpoints';
import { useApi } from '@/hooks/useApi';
import { Section, SectionHeading } from '../ui/Section';
import { SampleTag } from '../ui/States';
import s from './Testimonials.module.css';

/** Renders nothing until reviews exist, so an empty API hides the section. */
export function Testimonials() {
  const { data } = useApi('testimonials', (signal) => api.getTestimonials({ signal }));
  if (!data?.length) return null;
  return (
    <Section tone="white" labelledBy="reviews-title">
      <SectionHeading eyebrow="Kind words" title="What our clients say" id="reviews-title" />
      <ul className={s.list}>
        {data.map((t) => (
          <li key={t.id} className={s.card}>
            <Quote size={30} aria-hidden="true" className={s.mark} />
            <blockquote className={s.quote}>
              <p>{t.quote}</p>
            </blockquote>
            <p className={s.who}>
              <strong>{t.author}</strong>
              <span>{t.context}</span>
            </p>
            <SampleTag />
          </li>
        ))}
      </ul>
    </Section>
  );
}

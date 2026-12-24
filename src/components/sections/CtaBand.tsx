import { ArrowRight, Phone } from 'lucide-react';
import type { Cta } from '@/types/api';
import { ButtonLink } from '../ui/Button';
import s from './CtaBand.module.css';

export function CtaBand({
  title,
  text,
  primaryCta,
  secondaryCta,
}: {
  title: string;
  text: string;
  primaryCta: Cta;
  secondaryCta?: Cta;
}) {
  return (
    <section className={s.band} aria-labelledby="cta-title">
      <div className={`container ${s.inner}`}>
        <div className={s.copy}>
          <h2 id="cta-title" className={s.title}>
            {title}
          </h2>
          <p className={s.text}>{text}</p>
        </div>
        <div className={s.actions}>
          <ButtonLink href={primaryCta.href} size="lg" variant="dark" iconRight={<ArrowRight aria-hidden="true" />}>
            {primaryCta.label}
          </ButtonLink>
          {secondaryCta && (
            <ButtonLink
              href={secondaryCta.href}
              size="lg"
              variant="secondary"
              iconLeft={secondaryCta.href.startsWith('tel:') ? <Phone aria-hidden="true" /> : undefined}
            >
              {secondaryCta.label}
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}

import { Check, Mail, MessageCircle, Phone } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { useInstagram } from '@/components/sections/InstagramBand';
import { EmailText } from '@/components/ui/EmailText';
import { SocialIcon } from '@/components/ui/SocialIcon';
import { useSite } from '@/context/SiteContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import s from './QuotePage.module.css';

/** ?topic=… from service pages → what the email is about */
const TOPICS: Record<string, string> = {
  installation: 'Sound system installation',
  recording: 'Live recording',
  'live-band': 'Live band booking',
  sales: 'Equipment purchase',
};

const CHECKLIST = [
  'The date (or dates) and start time',
  'The venue or town',
  'The type of event and roughly how many guests',
  'The equipment you need, or what is performing',
  'Whether you need delivery, set-up or an engineer on the day',
];

export default function QuotePage() {
  const { site } = useSite();
  const [params] = useSearchParams();
  const ig = useInstagram();
  usePageMeta('Request a Quote', 'Email or call Mega Prosound for a quote on sound and musical equipment hire, sales, installation and events.');

  // What the visitor was looking at, from a product page or a service page
  const item = params.get('item')?.slice(0, 120) || '';
  const topic = TOPICS[params.get('topic') ?? ''] ?? '';
  const about = item || topic;

  const email = site?.email ?? 'mgstudiosandevents@gmail.com';
  const phone = site?.phone ?? { display: '+44 (0)7538 243251', e164: '+447538243251' };

  const subject = about ? `Quote request: ${about}` : 'Quote request';
  const body = [
    'Hello Mega Prosound,',
    '',
    about ? `I'd like a quote for: ${about}` : "I'd like a quote for my event.",
    '',
    'Date(s):',
    'Venue / town:',
    'Type of event and number of guests:',
    'Equipment needed:',
    'Delivery / set-up / engineer needed:',
    '',
    'Thank you,',
  ].join('\n');
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <>
      <PageHeader
        title="Request a quote"
        intro="Email or WhatsApp or call us with your event details and we'll come back to you with a tailored quote — usually the same working day."
        crumbs={[{ label: 'Quote' }]}
        image="/images/stock/header-quote.webp"
      />
      <Section tone="paper">
        {about && (
          <p className={s.about}>
            You're asking about: <strong>{about}</strong>
          </p>
        )}

        <div className={s.cards}>
          <a className={s.card} href={mailto}>
            <span className={s.icon} aria-hidden="true">
              <Mail size={28} />
            </span>
            <span className={s.label}>Email us</span>
            <span className={`${s.value} ${s.email}`}>
              <EmailText email={email} />
            </span>
          </a>

          <a className={s.card} href={`tel:${phone.e164}`}>
            <span className={s.icon} aria-hidden="true">
              <Phone size={28} />
            </span>
            <span className={s.label}>Call or WhatsApp us on</span>
            <span className={s.value}>{phone.display}</span>
          </a>
        </div>

        {site?.whatsapp && (
          <p className={s.whatsapp}>
            <MessageCircle size={18} aria-hidden="true" />
            Prefer to message?{' '}
            <a href={`https://wa.me/${site.whatsapp.e164}`} target="_blank" rel="noopener noreferrer">
              WhatsApp us on {site.whatsapp.display}
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
        )}

        {ig && (
          <p className={`${s.whatsapp} ${s.instagram}`}>
            <SocialIcon platform="instagram" size={18} />
            You can also message us on Instagram:{' '}
            <a href={ig.url} target="_blank" rel="noopener noreferrer">
              {ig.handle}
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
        )}

        <div className={s.tips}>
          <h2 className={s.tipsTitle}>To get your quote quickly, tell us</h2>
          <ul className={s.checks}>
            {CHECKLIST.map((t) => (
              <li key={t}>
                <Check size={18} aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <p className={s.note}>Not sure what you need? Just describe your event and we'll recommend the right set-up.</p>
        </div>
      </Section>
    </>
  );
}

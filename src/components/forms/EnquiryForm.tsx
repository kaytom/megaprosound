import { CheckCircle2, Send } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/api/endpoints';
import { useQuote } from '@/context/QuoteContext';
import { todayIso, validateEnquiry, type Errors } from '@/lib/validation';
import type { EnquiryInput, QuoteInput, SubmissionResult } from '@/types/api';
import { Button } from '../ui/Button';
import { SelectField, TextArea, TextField } from './Field';
import s from './EnquiryForm.module.css';

const EVENT_TYPES = [
  { value: '', label: 'Choose one' },
  { value: 'Wedding', label: 'Wedding' },
  { value: 'Corporate event', label: 'Corporate event' },
  { value: 'Private party', label: 'Private party' },
  { value: 'Church / religious event', label: 'Church / religious event' },
  { value: 'Concert / live music', label: 'Concert / live music' },
  { value: 'Installation', label: 'Sound system installation' },
  { value: 'Live recording', label: 'Live recording' },
  { value: 'Equipment purchase', label: 'Equipment purchase' },
  { value: 'Live band booking', label: 'Live band booking' },
  { value: 'Other', label: 'Something else' },
];

const TOPIC_TO_EVENT: Record<string, string> = {
  installation: 'Installation',
  recording: 'Live recording',
  'live-band': 'Live band booking',
  sales: 'Equipment purchase',
};

type Values = QuoteInput;

// Quote request form (the site's only form; the separate contact form was removed).
export function EnquiryForm({ topic }: { topic?: string | null }) {
  const quote = useQuote();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>({
    name: '',
    email: '',
    phone: '',
    eventType: (topic && TOPIC_TO_EVENT[topic]) || '',
    eventDate: '',
    venue: '',
    message: '',
    company: '',
    hireStart: '',
    hireEnd: '',
    delivery: 'deliver-and-setup',
    items: [],
  });
  const [errors, setErrors] = useState<Errors<Values>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const set = <K extends keyof Values>(k: K) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    const errs: Errors<Values> = validateEnquiry(values as EnquiryInput);
    if (!values.hireStart) errs.hireStart = 'Please choose a start date.';
    if (values.hireEnd && values.hireStart && values.hireEnd < values.hireStart) errs.hireEnd = 'End date is before the start date.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      // Move focus to the first invalid field
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitQuote({ ...values, items: quote.lines });
      setResult(res);
      quote.clear();
    } catch (err) {
      setServerError((err as Error).message || 'Sorry, something went wrong. Please try again or call us.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result?.success) {
    return (
      <div className={s.success} role="status">
        <CheckCircle2 size={44} aria-hidden="true" />
        <h2>Thank you, {values.name.split(' ')[0]}!</h2>
        <p>{result.message}</p>
        {result.reference && (
          <p className={s.ref}>
            Your reference: <strong>{result.reference}</strong>
          </p>
        )}
      </div>
    );
  }

  const min = todayIso();

  return (
    <form ref={formRef} className={s.form} onSubmit={onSubmit} noValidate>
      <div className={s.grid}>
        <TextField label="Your name" name="name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} required />
        <TextField label="Email" name="email" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} required />
        <TextField label="Phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set('phone')} error={errors.phone} optional />
        <SelectField label="What's it for?" name="eventType" value={values.eventType} onChange={set('eventType')} options={EVENT_TYPES} optional />

        <>
            <TextField label="Hire start" name="hireStart" type="date" min={min} value={values.hireStart} onChange={set('hireStart')} error={errors.hireStart} required />
            <TextField label="Hire end" name="hireEnd" type="date" min={values.hireStart || min} value={values.hireEnd} onChange={set('hireEnd')} error={errors.hireEnd} optional />
            <SelectField
              label="Delivery"
              name="delivery"
              value={values.delivery}
              onChange={set('delivery')}
              options={[
                { value: 'deliver-and-setup', label: 'Deliver and set up' },
                { value: 'deliver', label: 'Deliver only' },
                { value: 'collect', label: "I'll collect" },
              ]}
            />
        </>
        <TextField label="Venue / town" name="venue" autoComplete="address-level2" value={values.venue} onChange={set('venue')} optional />
        <TextArea
          className={s.full}
          label="Anything else we should know?"
          name="message"
          value={values.message}
          onChange={set('message')}
          error={errors.message}
          hint="Guest numbers, running order, what's performing, venue access…"
          required
        />
        {/* Honeypot: hidden from people, often filled by bots */}
        <div className={s.hp} aria-hidden="true">
          <label>
            Company
            <input type="text" name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={set('company')} />
          </label>
        </div>
      </div>

      {serverError && (
        <p className={s.serverError} role="alert">
          {serverError}
        </p>
      )}

      <div className={s.submitRow}>
        <Button type="submit" size="lg" loading={submitting} iconRight={<Send aria-hidden="true" />}>
          Send quote request
        </Button>
        <p className={s.privacy}>
          We only use your details to reply to you. See our <Link to="/privacy-policy">privacy policy</Link>.
        </p>
      </div>
    </form>
  );
}

import type { EnquiryInput } from '@/types/api';

export type Errors<T> = Partial<Record<keyof T, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+()\d\s-]{7,20}$/;

export function validateEnquiry(v: EnquiryInput): Errors<EnquiryInput> {
  const e: Errors<EnquiryInput> = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!EMAIL.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (v.phone.trim() && !PHONE.test(v.phone.trim())) e.phone = 'Please enter a valid phone number.';
  if (v.message.trim().length < 10) e.message = 'Please tell us a little more (at least 10 characters).';
  if (v.eventDate) {
    const d = new Date(v.eventDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!Number.isNaN(d.getTime()) && d < today) e.eventDate = 'The event date is in the past.';
  }
  return e;
}

export function todayIso(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

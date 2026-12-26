const gbp = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0,
});

export function formatPrice(value: number | null | undefined): string {
  return value == null ? 'POA' : gbp.format(value);
}

/** "2026-06" → "June 2026" */
export function formatMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** True for links that should use a plain <a> rather than the router */
export function isExternal(href: string): boolean {
  return /^(https?:|mailto:|tel:|sms:|#)/.test(href);
}

/** An email address that may only wrap after the "@" (never mid-word), e.g. on small screens. */
export function emailParts(email: string): [string, string] {
  const at = email.indexOf('@');
  return at < 0 ? [email, ''] : [email.slice(0, at + 1), email.slice(at + 1)];
}

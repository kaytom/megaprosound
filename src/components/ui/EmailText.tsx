import { emailParts } from '@/lib/format';

/** Shows an email address that wraps only after the "@" when space is short. */
export function EmailText({ email }: { email: string }) {
  const [user, domain] = emailParts(email);
  return (
    <span style={{ overflowWrap: 'normal', wordBreak: 'normal' }}>
      {user}
      <wbr />
      {domain}
    </span>
  );
}

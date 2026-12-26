import { useSite } from '@/context/SiteContext';
import { SocialIcon } from '../ui/SocialIcon';
import s from './InstagramBand.module.css';

/** The business's Instagram account from site settings, if it has one. */
export function useInstagram() {
  const { site } = useSite();
  return site?.socials.find((so) => so.platform === 'instagram');
}

/** "See more on Instagram" call-out, e.g. under the Events Gallery. */
export function InstagramBand({ text }: { text: string }) {
  const ig = useInstagram();
  if (!ig) return null;
  return (
    <div className={s.band}>
      <span className={s.icon} aria-hidden="true">
        <SocialIcon platform="instagram" size={28} />
      </span>
      <div className={s.copy}>
        <p className={s.title}>See more on Instagram</p>
        <p className={s.text}>{text}</p>
      </div>
      <a className={s.btn} href={ig.url} target="_blank" rel="noopener noreferrer" aria-label={`Follow ${ig.handle} on Instagram (opens in a new tab)`}>
        Follow {ig.handle}
      </a>
    </div>
  );
}

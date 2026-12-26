import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '@/context/SiteContext';
import { Logo } from '../ui/Logo';
import { EmailText } from '../ui/EmailText';
import { SOCIAL_LABEL, SocialIcon } from '../ui/SocialIcon';
import s from './Footer.module.css';

export function Footer() {
  const { site, navigation } = useSite();
  const year = new Date().getFullYear();

  return (
    <footer className={s.footer}>
      <div className={s.eq} aria-hidden="true">
        {Array.from({ length: 48 }).map((_, i) => (
          <i key={i} style={{ height: `${18 + ((i * 37) % 70)}%`, animationDelay: `${-(i % 9) * 0.17}s` }} />
        ))}
      </div>
      <div className={`container ${s.grid}`}>
        <div className={s.brand}>
          <Logo />
          {site && <p className={s.tagline}>{site.tagline}</p>}
          {site && <p className={s.desc}>{site.description}</p>}
          {site && (
            <div className={s.socials}>
              {site.socials.map((so) => (
                <a key={so.platform} href={so.url} target="_blank" rel="noopener noreferrer" aria-label={`${SOCIAL_LABEL[so.platform]} ${so.handle} (opens in a new tab)`}>
                  <SocialIcon platform={so.platform} size={18} />
                  <span>{so.handle}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        {navigation?.footer.map((col) => (
          <nav key={col.heading} className={s.col} aria-label={col.heading}>
            <h2 className={s.heading}>{col.heading}</h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link to={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {site && (
          <div className={s.col}>
            <h2 className={s.heading}>Contact</h2>
            <ul className={s.contact}>
              <li>
                <Phone size={16} aria-hidden="true" />
                <a href={`tel:${site.phone.e164}`}>{site.phone.display}</a>
              </li>
              {site.whatsapp && (
                <li>
                  <MessageCircle size={16} aria-hidden="true" />
                  <a href={`https://wa.me/${site.whatsapp.e164}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp us
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </li>
              )}
              <li>
                <Mail size={16} aria-hidden="true" />
                <a href={`mailto:${site.email}`}>
                  <EmailText email={site.email} />
                </a>
              </li>
              <li>
                <MapPin size={16} aria-hidden="true" />
                <span>{site.address ?? site.serviceArea}</span>
              </li>
            </ul>
          </div>
        )}
      </div>

      <div className={s.bottom}>
        <div className={`container ${s.bottomInner}`}>
          <p>
            © {year} {site?.name ?? 'Mega Prosound'}. All rights reserved.
            {site?.companyNumber && ` Company no. ${site.companyNumber}.`}
          </p>
          <ul className={s.legal}>
            {navigation?.legal.map((l) => (
              <li key={l.href}>
                <Link to={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

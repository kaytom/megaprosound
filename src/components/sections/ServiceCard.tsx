import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Service } from '@/types/api';
import { Icon } from '../ui/Icon';
import s from './ServiceCard.module.css';

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link to={`/services/${service.slug}`} className={s.card}>
      <span className={s.icon}>
        <Icon name={service.icon} size={26} />
      </span>
      <h3 className={s.title}>{service.title}</h3>
      <p className={s.text}>{service.summary}</p>
      <span className={s.more}>
        Find out more <ArrowRight size={18} aria-hidden="true" />
      </span>
    </Link>
  );
}

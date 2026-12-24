import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Category } from '@/types/api';
import { Icon } from '../ui/Icon';
import s from './CategoryCard.module.css';

export function CategoryCard({ category, index }: { category: Category; index?: number }) {
  return (
    <Link to={`/hire/${category.slug}`} className={s.card}>
      {index !== undefined && (
        <span className={s.num} aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
      )}
      <span className={s.icon}>
        <Icon name={category.icon} size={30} />
      </span>
      <h3 className={s.title}>{category.name}</h3>
      <p className={s.text}>{category.summary}</p>
      <span className={s.more}>
        {category.productCount > 0 ? `${category.productCount} items to hire` : 'View range'}
        <ArrowRight size={18} aria-hidden="true" />
      </span>
    </Link>
  );
}

import type { ProcessStep } from '@/types/api';
import s from './ProcessSteps.module.css';

export function ProcessSteps({ steps }: { steps: ProcessStep[] }) {
  return (
    <ol className={s.steps}>
      {steps.map((st, i) => (
        <li key={st.title} className={s.step}>
          <span className={s.num} aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <h3 className={s.title}>{st.title}</h3>
          <p className={s.text}>{st.text}</p>
        </li>
      ))}
    </ol>
  );
}

import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx, isExternal } from '@/lib/format';
import s from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'ghost' | 'dark' | 'link';
type Size = 'sm' | 'md' | 'lg';

interface CommonProps {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  children: ReactNode;
}

function classes(variant: Variant, size: Size, block?: boolean, className?: string) {
  return cx(s.btn, s[variant], s[size], block && s.block, className);
}

/** A link styled as a button. Internal paths use the router. */
export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  block,
  iconLeft,
  iconRight,
  className,
  children,
  ...rest
}: CommonProps & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className' | 'children'>) {
  const cls = classes(variant, size, block, className);
  const inner = (
    <>
      {iconLeft}
      <span>{children}</span>
      {iconRight}
    </>
  );
  if (isExternal(href)) {
    const newTab = href.startsWith('http');
    return (
      <a href={href} className={cls} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <Link to={href} className={cls} {...rest}>
      {inner}
    </Link>
  );
}

export const Button = forwardRef<
  HTMLButtonElement,
  CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { loading?: boolean }
>(function Button(
  { variant = 'primary', size = 'md', block, iconLeft, iconRight, className, children, loading, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={classes(variant, size, block, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className={s.spinner} aria-hidden="true" /> : iconLeft}
      <span>{children}</span>
      {!loading && iconRight}
    </button>
  );
});

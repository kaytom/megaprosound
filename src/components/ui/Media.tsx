import { useState } from 'react';
import type { IconName, ImageRef } from '@/types/api';
import { cx } from '@/lib/format';
import { Icon } from './Icon';
import s from './Media.module.css';

/**
 * Image with a fixed aspect ratio. When the API has no image yet (src null)
 * or the image fails to load, a branded placeholder with an icon is shown,
 * so the layout never breaks while photos are being collected.
 */
export function Media({
  image,
  ratio = '4 / 3',
  icon = 'speaker',
  label,
  className,
  priority,
  fit,
  position,
}: {
  image: ImageRef | null | undefined;
  ratio?: string;
  icon?: IconName;
  label?: string;
  className?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain';
  position?: string;
}) {
  const objectFit = fit ?? image?.fit ?? 'cover';
  const [failed, setFailed] = useState(false);
  const [w, h] = ratio.split('/').map((n) => Number(n.trim()));
  const showImg = image?.src && !failed;
  const backdrop = showImg && objectFit === 'contain' ? image?.background ?? '#fff' : undefined;

  return (
    <div
      className={cx(s.media, !showImg && s.placeholder, className)}
      // padding-top fallback keeps the ratio on browsers without aspect-ratio
      style={{ paddingTop: `${(h / w) * 100}%`, background: backdrop }}
    >
      {showImg ? (
        <img
          src={image!.src!}
          alt={image!.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          style={{ objectFit, objectPosition: position ?? image?.position }}
        />
      ) : (
        <div className={s.ph} role={image?.alt ? 'img' : undefined} aria-label={image?.alt || undefined}>
          <span className={s.rings} aria-hidden="true" />
          <Icon name={icon} size={44} />
          {label && <span className={s.phLabel}>{label}</span>}
        </div>
      )}
    </div>
  );
}

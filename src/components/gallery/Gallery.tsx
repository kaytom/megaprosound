import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { cx } from '@/lib/format';
import type { GalleryPhoto } from '@/types/api';
import s from './Gallery.module.css';

const toKey = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const ratio = (p: GalleryPhoto) => p.width / p.height;

/** Target row height and gap for the gallery's width (phone → desktop). */
function rowSpec(width: number) {
  if (width < 480) return { target: 150, gap: 6 };
  if (width < 768) return { target: 180, gap: 6 };
  if (width < 1100) return { target: 220, gap: 10 };
  return { target: 270, gap: 12 };
}

/**
 * Justified layout: split photos into rows that fill the full width, choosing
 * each break so the row height lands as close as possible to the target.
 * Order is kept, nothing is cropped. The last row isn't stretched.
 */
function buildRows(photos: GalleryPhoto[], width: number) {
  const { target, gap } = rowSpec(width);
  const rows: { items: number[]; filler: number }[] = [];
  let items: number[] = [];
  let sum = 0;
  photos.forEach((p, i) => {
    const ar = ratio(p);
    const h = (width - gap * items.length) / (sum + ar);
    if (h < target && items.length > 0) {
      const hPrev = (width - gap * (items.length - 1)) / sum;
      if (Math.abs(hPrev - target) < Math.abs(h - target)) {
        rows.push({ items, filler: 0 });
        items = [i];
        sum = ar;
        return;
      }
      rows.push({ items: [...items, i], filler: 0 });
      items = [];
      sum = 0;
      return;
    }
    items.push(i);
    sum += ar;
  });
  if (items.length) {
    // Pad the last row so its photos stay at the target height
    const fill = (width - gap * (items.length - 1)) / target - sum;
    rows.push({ items, filler: Math.max(0, fill) });
  }
  return { rows, gap };
}

/** Measures an element's width and keeps it up to date. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Photos shown at first, and added by each "Show more" press. */
const PAGE = 24;

/**
 * Photo gallery: category filters, a justified-rows grid (every row is filled
 * edge to edge, photos keep their shape and are never cropped, and the order
 * reads left to right) and a full-screen viewer. Photos come from
 * `npm run gallery` (see gallery/README.md), best first.
 */
export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const [params, setParams] = useSearchParams();
  const filter = params.get('cat') ?? '';
  const [open, setOpen] = useState<number | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [gridRef, width] = useWidth<HTMLDivElement>();

  const categories = [...new Set(photos.map((p) => p.category).filter((c): c is string => !!c))];
  const filtered = filter ? photos.filter((p) => p.category && toKey(p.category) === filter) : photos;
  const visible = filtered.slice(0, limit);
  const remaining = filtered.length - visible.length;
  const layout = width ? buildRows(visible, width) : null;

  // A new filter starts from the top again
  useEffect(() => setLimit(PAGE), [filter]);

  const setFilter = (key: string) => {
    const next = new URLSearchParams(params);
    if (key) next.set('cat', key);
    else next.delete('cat');
    setParams(next, { replace: true });
  };

  const showMore = () => {
    const firstNew = limit;
    setLimit((n) => n + PAGE);
    // Move keyboard focus to the first new photo so keyboard users carry on from there
    requestAnimationFrame(() => gridRef.current?.querySelectorAll<HTMLButtonElement>('button')[firstNew]?.focus({ preventScroll: true }));
  };

  return (
    <>
      {categories.length > 1 && (
        <div className={s.chips} role="group" aria-label="Filter photos">
          <button type="button" className={cx(s.chip, !filter && s.chipOn)} aria-pressed={!filter} onClick={() => setFilter('')}>
            All <span className={s.chipCount}>{photos.length}</span>
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className={cx(s.chip, filter === toKey(c) && s.chipOn)}
              aria-pressed={filter === toKey(c)}
              onClick={() => setFilter(toKey(c))}
            >
              {c} <span className={s.chipCount}>{photos.filter((p) => p.category === c).length}</span>
            </button>
          ))}
        </div>
      )}

      <div ref={gridRef} role="list" aria-label="Photos" style={{ minHeight: layout ? undefined : '60vh' }}>
        {layout?.rows.map((row) => (
          <div key={visible[row.items[0]].id} className={s.row} style={{ gap: layout.gap, marginBottom: layout.gap }}>
            {row.items.map((i) => {
              const p = visible[i];
              const ar = ratio(p);
              return (
                <div key={p.id} role="listitem" className={s.item} style={{ flex: `${ar} 1 0` }}>
                  <button type="button" className={s.tile} onClick={() => setOpen(i)}>
                    <img
                      src={p.thumb}
                      alt={p.alt}
                      width={p.thumbWidth ?? p.width}
                      height={p.thumbWidth ? Math.round((p.thumbWidth * p.height) / p.width) : p.height}
                      loading={i < 8 ? 'eager' : 'lazy'}
                      decoding="async"
                      style={{ backgroundColor: p.color, aspectRatio: String(ar) } as CSSProperties}
                    />
                    <span className={s.overlay} aria-hidden="true">
                      {p.caption && <span className={s.caption}>{p.caption}</span>}
                      <Expand size={18} />
                    </span>
                  </button>
                </div>
              );
            })}
            {row.filler > 0 && <div aria-hidden="true" style={{ flex: `${row.filler} 1 0` }} />}
          </div>
        ))}
      </div>

      {remaining > 0 && (
        <div className={s.more}>
          <button type="button" className={s.moreBtn} onClick={showMore}>
            Show more photos
          </button>
          <p className={s.moreCount}>
            Showing {visible.length} of {filtered.length}
          </p>
        </div>
      )}

      <Lightbox photos={filtered} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </>
  );
}

function Lightbox({
  photos,
  index,
  onChange,
  onClose,
}: {
  photos: GalleryPhoto[];
  index: number | null;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const swipeX = useRef<number | null>(null);
  const swiped = useRef(false);
  const photo = index !== null ? photos[index] : null;
  const count = photos.length;

  const go = (step: number) => {
    if (index === null || count < 2) return;
    onChange((index + step + count) % count);
  };

  // Open/close the native modal dialog (gives focus trapping, Esc and focus return for free)
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (photo && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = 'hidden';
    } else if (!photo && d.open) {
      d.close();
    }
  }, [photo]);

  // Preload the neighbours so next/previous feel instant
  useEffect(() => {
    if (index === null || count < 2) return;
    [photos[(index + 1) % count], photos[(index - 1 + count) % count]].forEach((p) => {
      const img = new Image();
      img.src = p.src;
    });
  }, [index, photos, count]);

  const onPointerDown = (e: PointerEvent) => {
    swipeX.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (swipeX.current === null) return;
    const dx = e.clientX - swipeX.current;
    swipeX.current = null;
    swiped.current = Math.abs(dx) > 50;
    if (swiped.current) go(dx < 0 ? 1 : -1);
  };

  return (
    <dialog
      ref={ref}
      className={s.lightbox}
      aria-label="Photo viewer"
      onClose={() => {
        document.documentElement.style.overflow = '';
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
      // Click on the dark area (not the photo or buttons) closes
      onClick={(e) => {
        if (swiped.current) {
          swiped.current = false; // the click that ends a swipe shouldn't close the viewer
          return;
        }
        if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.backdrop) ref.current?.close();
      }}
    >
      {photo && (
        <>
          <div className={s.lbTop}>
            <span className={s.counter} aria-live="polite">
              {(index ?? 0) + 1} / {count}
            </span>
            <button type="button" className={s.lbBtn} onClick={() => ref.current?.close()} aria-label="Close photo viewer" autoFocus>
              <X size={24} aria-hidden="true" />
            </button>
          </div>

          <figure className={s.stage} data-backdrop="1" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
            <img
              key={photo.id}
              className={s.lbImg}
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              style={{ backgroundColor: photo.color }}
              draggable={false}
            />
            {(photo.caption || photo.category) && (
              <figcaption className={s.lbCaption}>
                {photo.caption}
                {photo.category && <span className={s.lbCat}>{photo.category}</span>}
              </figcaption>
            )}
          </figure>

          {count > 1 && (
            <>
              <button type="button" className={cx(s.lbBtn, s.prev)} onClick={() => go(-1)} aria-label="Previous photo">
                <ChevronLeft size={30} aria-hidden="true" />
              </button>
              <button type="button" className={cx(s.lbBtn, s.next)} onClick={() => go(1)} aria-label="Next photo">
                <ChevronRight size={30} aria-hidden="true" />
              </button>
            </>
          )}
        </>
      )}
    </dialog>
  );
}

import { type TouchEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../components';

const MAX_ZOOM = 4;
const clamp = (z: number) => Math.min(MAX_ZOOM, Math.max(1, Math.round(z * 100) / 100));

/** One image of a gallery shown full screen (AC-14.9). */
export interface LightboxImage {
  src: string;
  alt: string;
  /** The image's "Nhãn" ('' = none). */
  label: string;
}

/**
 * AC-14.4: the image full screen, zoom up to 4× (pinch or +/−), caption and "Đóng". With `items` (a "Bộ ảnh", AC-14.9)
 * it also shows the image's label, "{x}/{n}" and "Ảnh trước" / "Ảnh sau" (or ← / →) without leaving full screen.
 */
export function ImageLightbox({
  src,
  alt,
  caption,
  items,
  start = 0,
  onClose,
}: {
  src?: string;
  alt?: string;
  caption: string;
  items?: readonly LightboxImage[];
  /** Index in `items` shown first. */
  start?: number;
  onClose: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [index, setIndex] = useState(start);
  const close = useRef<HTMLButtonElement>(null);
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const count = items?.length ?? 0;
  const current = items?.[index];
  const image = current ?? { src: src ?? '', alt: alt ?? '', label: '' };

  /** Moves `by` images within the gallery, back at 100 %. */
  const step = useCallback(
    (by: number) => {
      setIndex((i) => Math.min(Math.max(i + by, 0), Math.max(count - 1, 0)));
      setZoom(1);
    },
    [count],
  );

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [onClose, step]);

  const distance = (e: TouchEvent) => {
    const [a, b] = [e.touches[0], e.touches[1]];
    return a && b ? Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) : 0;
  };

  return (
    <div
      className="st-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={image.label || image.alt || 'Hình ảnh'}
    >
      <div className="st-lightbox__bar">
        <Button
          size="sm"
          variant="ghost"
          aria-label="Thu nhỏ"
          disabled={zoom <= 1}
          onClick={() => setZoom((z) => clamp(z - 0.5))}
        >
          −
        </Button>
        <span className="small num">{Math.round(zoom * 100)}%</span>
        <Button
          size="sm"
          variant="ghost"
          aria-label="Phóng to"
          disabled={zoom >= MAX_ZOOM}
          onClick={() => setZoom((z) => clamp(z + 0.5))}
        >
          +
        </Button>
        <span className="grow" />
        <button ref={close} type="button" className="btn btn--outline btn--sm" onClick={onClose}>
          Đóng
        </button>
      </div>
      <div
        className="st-lightbox__stage"
        onTouchStart={(e) => {
          if (e.touches.length === 2) pinch.current = { dist: distance(e), zoom };
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 2 && pinch.current?.dist) {
            setZoom(clamp((pinch.current.zoom * distance(e)) / pinch.current.dist));
          }
        }}
        onTouchEnd={() => {
          pinch.current = null;
        }}
      >
        <img
          src={image.src}
          alt={image.alt}
          style={{ width: `${zoom * 100}%` }}
          draggable={false}
        />
      </div>
      {items && (
        <div className="st-lightbox__nav">
          <Button size="sm" variant="outline" disabled={index <= 0} onClick={() => step(-1)}>
            <span aria-hidden="true">‹</span> Ảnh trước
          </Button>
          <span className="st-lightbox__label">
            {image.label && <span className="strong">{image.label}</span>}
            <span className="small num" aria-live="polite">
              {index + 1}/{count}
            </span>
          </span>
          <Button size="sm" variant="outline" disabled={index >= count - 1} onClick={() => step(1)}>
            Ảnh sau <span aria-hidden="true">›</span>
          </Button>
        </div>
      )}
      {caption && <p className="st-lightbox__caption">{caption}</p>}
    </div>
  );
}

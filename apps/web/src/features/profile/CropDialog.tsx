import { PHOTO_LIMITS, PROFILE_MESSAGES as M, type PhotoKind } from '@sat/shared';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Dialog } from '../../components';
import { ApiError } from '../../lib/api-client';
import { useToastStore } from '../toast/toast-store';
import { type PhotoSource, cropToBlob } from './photo-file';
import { useProfileStore } from './profile-store';

const TITLE: Record<PhotoKind, string> = {
  avatar: 'Cắt ảnh đại diện',
  cover: 'Cắt ảnh bìa',
};

/** Frame size on screen: 1:1 for the avatar, 3:1 like the S10 / S12 header for the cover (AC-5.2). */
function frameSize(kind: PhotoKind): { w: number; h: number } {
  const room = Math.max(240, Math.min(window.innerWidth - 64, kind === 'avatar' ? 300 : 560));
  return kind === 'avatar' ? { w: room, h: room } : { w: room, h: Math.round(room / 3) };
}

interface View {
  zoom: number;
  x: number;
  y: number;
}

/**
 * AC-5.2 … AC-5.6: drag to move, 1–3× zoom (pinch, wheel, slider, "+" / "−"), arrows to move (NFR-6), "Đặt lại", "Lưu",
 * "Hủy"; upload with a percentage and "Hủy tải lên"; on failure the frame and the chosen area stay for another try.
 */
export function CropDialog({
  kind,
  source,
  onClose,
}: {
  kind: PhotoKind;
  source: PhotoSource;
  onClose: (saved: boolean) => void;
}) {
  const uploadPhoto = useProfileStore((s) => s.uploadPhoto);
  const push = useToastStore((s) => s.push);
  const frame = useMemo(() => frameSize(kind), [kind]);
  const base = Math.max(frame.w / source.width, frame.h / source.height);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  const clamp = useCallback(
    (v: View): View => {
      const zoom = Math.min(Math.max(v.zoom, 1), PHOTO_LIMITS.zoomMax);
      const k = base * zoom;
      const minX = frame.w - source.width * k;
      const minY = frame.h - source.height * k;
      return {
        zoom,
        x: Math.min(0, Math.max(minX, v.x)),
        y: Math.min(0, Math.max(minY, v.y)),
      };
    },
    [base, frame, source],
  );
  const centred = useCallback(
    (): View =>
      clamp({
        zoom: 1,
        x: (frame.w - source.width * base) / 2,
        y: (frame.h - source.height * base) / 2,
      }),
    [base, clamp, frame, source],
  );
  const [view, setView] = useState<View>(centred);

  /** Zoom around the frame's centre. */
  const zoomTo = (zoom: number) =>
    setView((v) => {
      const k = base * v.zoom;
      const cx = (frame.w / 2 - v.x) / k;
      const cy = (frame.h / 2 - v.y) / k;
      const z = Math.min(Math.max(zoom, 1), PHOTO_LIMITS.zoomMax);
      const k2 = base * z;
      return clamp({ zoom: z, x: frame.w / 2 - cx * k2, y: frame.h / 2 - cy * k2 });
    });

  // the visible area, redrawn on every change
  useEffect(() => {
    const c = canvas.current;
    const g = c?.getContext('2d');
    if (!c || !g) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(frame.w * dpr);
    c.height = Math.round(frame.h * dpr);
    const k = base * view.zoom;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(
      source.bitmap,
      -view.x / k,
      -view.y / k,
      frame.w / k,
      frame.h / k,
      0,
      0,
      c.width,
      c.height,
    );
  }, [view, base, frame, source]);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      if (a && b) pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: view.zoom };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      if (a && b)
        zoomTo(pinch.current.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.dist));
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    setView((v) => clamp({ ...v, x: v.x + dx, y: v.y + dy }));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = 10;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const m = moves[e.key];
    if (m) {
      e.preventDefault();
      setView((v) => clamp({ ...v, x: v.x + m[0], y: v.y + m[1] }));
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoomTo(view.zoom + 0.1);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      zoomTo(view.zoom - 0.1);
    }
  };

  const save = async () => {
    setError(null);
    setProgress(0);
    const k = base * view.zoom;
    try {
      const blob = await cropToBlob(source, kind, {
        sx: -view.x / k,
        sy: -view.y / k,
        sw: frame.w / k,
        sh: frame.h / k,
      });
      abort.current = new AbortController();
      await uploadPhoto(kind, blob, { onProgress: setProgress, signal: abort.current.signal });
      push(kind === 'avatar' ? M.avatarSaved : M.coverSaved, 'success');
      onClose(true);
    } catch (err) {
      setProgress(null);
      // "Hủy tải lên": back to the frame silently; the old photo stays (AC-5.5).
      if (err instanceof ApiError && err.code === 'ABORTED') return;
      // AC-6.6 / AC-5.6: the server's reason when it gave one, else the generic retry message.
      setError(err instanceof ApiError && err.status === 429 ? M.rateLimited : M.uploadFailed);
    } finally {
      abort.current = null;
    }
  };

  const busy = progress !== null;
  return (
    <Dialog
      open
      onClose={() => {
        abort.current?.abort();
        onClose(false);
      }}
      title={TITLE[kind]}
      size="md"
      className="crop-dialog"
      footer={
        <div className="crop-actions">
          <Button variant="ghost" onClick={() => setView(centred())} disabled={busy}>
            Đặt lại
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              abort.current?.abort();
              onClose(false);
            }}
            disabled={busy}
          >
            Hủy
          </Button>
          <Button onClick={() => void save()} loading={busy} disabled={busy}>
            Lưu
          </Button>
        </div>
      }
    >
      <div className="crop">
        <div
          className={`crop-frame crop-frame--${kind}`}
          style={{ width: frame.w, height: frame.h }}
          tabIndex={0}
          role="group"
          aria-label="Vùng cắt ảnh. Kéo hoặc dùng phím mũi tên để di chuyển, phím + và − để phóng to, thu nhỏ."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={(e) => zoomTo(view.zoom - e.deltaY * 0.0015)}
          onKeyDown={onKey}
        >
          <canvas ref={canvas} style={{ width: frame.w, height: frame.h }} aria-hidden="true" />
          {kind === 'avatar' && <span className="crop-mask" aria-hidden="true" />}
        </div>
        <label className="crop-zoom">
          <span className="small">Phóng to</span>
          <input
            type="range"
            min={1}
            max={PHOTO_LIMITS.zoomMax}
            step={0.01}
            value={view.zoom}
            onChange={(e) => zoomTo(Number(e.target.value))}
            disabled={busy}
          />
          <span className="small num">{view.zoom.toFixed(1)}×</span>
        </label>
        {busy && (
          <div className="crop-progress" role="status">
            <span className="crop-progress__bar" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </span>
            <span className="small num">Đang tải lên {progress}%</span>
            <Button variant="ghost" size="sm" onClick={() => abort.current?.abort()}>
              Hủy tải lên
            </Button>
          </div>
        )}
        {error && (
          <p className="err-msg" role="alert">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}

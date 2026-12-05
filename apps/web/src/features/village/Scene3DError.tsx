import type { Scene3DFailure } from '@sat/shared';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Button, Skeleton } from '../../components';
import { reportClientEvent, scene3dErrorEvent } from '../../lib/client-events';
import { homePath } from '../../lib/home-path';
import './scene3d-error.css';

/** Exact wording of the "3D cannot run" screen (V26-96). */
const SCENE3D_ERROR_TEXT = {
  title: 'Không tải được hình 3D',
  body: 'Thiết bị hoặc kết nối mạng của bạn chưa hiển thị được phần này. Hãy kiểm tra kết nối rồi mở lại sau.',
  home: 'Về trang chủ',
} as const;

/** Why the 3D could not run (V26-99 P3-3: logged with the screen so the real failure rate is known). */
export type { Scene3DFailure } from '@sat/shared';

/**
 * V26-96: what a Giải trí screen (S23 – S27, S31, S32) shows when its 3D cannot run — no WebGL, the lazy 3D chunk failed
 * to load, or the scene threw on start. A skeleton of the screen, the error and "Về trang chủ" (S01); no 2D version and
 * no retry. The screen keeps its own top bar around it. V26-99 P3-3: each showing reports once (`POST /api/client-events`)
 * the screen id, the reason (`init` when the caller gives none) and the device class — no personal data.
 */
export function Scene3DError({
  className,
  screen,
  reason = 'init',
}: {
  className?: string;
  /** The screen id the error stands on (e.g. 'S26'), reported with the reason. */
  screen: string;
  /** V26-99 P3-3: why the 3D could not run, reported once per showing. */
  reason?: Scene3DFailure;
}) {
  const navigate = useNavigate();
  const heading = useRef<HTMLHeadingElement>(null);
  // once per showing (a re-render or React's dev double effect does not report again)
  const reported = useRef(false);
  useEffect(() => {
    if (reported.current) return;
    reported.current = true;
    void reportClientEvent(scene3dErrorEvent(screen, reason));
  }, [screen, reason]);
  useEffect(() => {
    // after the page's own mount focus (its title), so the HV lands on the error
    const timer = window.setTimeout(() => heading.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className={['scene3d-error', className].filter(Boolean).join(' ')} data-scene3d="error">
      <div className="scene3d-error__skeleton" aria-hidden="true">
        <Skeleton className="scene3d-error__stage" height="100%" />
        <Skeleton lines={3} height={16} />
      </div>
      <section className="scene3d-error__card" aria-labelledby="scene3d-error-title">
        <h2 id="scene3d-error-title" ref={heading} tabIndex={-1} className="scene3d-error__title">
          {SCENE3D_ERROR_TEXT.title}
        </h2>
        <p role="alert" className="scene3d-error__body">
          {SCENE3D_ERROR_TEXT.body}
        </p>
        <Button onClick={() => void navigate(homePath('HV'))}>{SCENE3D_ERROR_TEXT.home}</Button>
      </section>
    </div>
  );
}

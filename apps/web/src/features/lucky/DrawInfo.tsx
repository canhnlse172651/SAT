import { useEffect, useRef, useState } from 'react';
import { LUCKY_TEXT } from './lucky-text';

const pad = (n: number) => String(n).padStart(2, '0');

/** "hh:mm:ss" left until `drawAt`, never below 0. */
export function hms(msLeft: number): string {
  const s = Math.max(0, Math.ceil(msLeft / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

/**
 * The open draw (021 REQ-6): "Quay số lúc 20:00", "Hôm nay · …" / "Ngày mai · …" and "Còn hh:mm:ss" by the server's
 * clock (device time + the offset measured at load — AC-6.2); at 0 it calls `onZero` once (AC-6.3). The countdown is not
 * a live region (AC-16.2).
 */
export function DrawInfo({
  day,
  drawAt,
  offsetMs,
  onZero,
}: {
  day: string;
  drawAt: string;
  offsetMs: number;
  onZero: () => void;
}) {
  const target = new Date(drawAt).getTime();
  const [now, setNow] = useState(() => Date.now() + offsetMs);
  const fired = useRef<string | null>(null);
  const zero = useRef(onZero);
  zero.current = onZero;
  useEffect(() => {
    const tick = () => {
      const t = Date.now() + offsetMs;
      setNow(t);
      if (t >= target && fired.current !== drawAt) {
        fired.current = drawAt;
        zero.current();
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [offsetMs, target, drawAt]);
  // "Hôm nay" while the open draw is on the server's current Vietnam date
  const today = new Date(now + 7 * 3600_000).toISOString().slice(0, 10) === day;
  return (
    <section className="lucky-card lucky-draw" aria-label={LUCKY_TEXT.drawAt}>
      <p className="lucky-draw__at">{LUCKY_TEXT.drawAt}</p>
      <p className="lucky-draw__day">{today ? LUCKY_TEXT.today(day) : LUCKY_TEXT.tomorrow(day)}</p>
      <p className="lucky-draw__left" data-left={Math.max(0, target - now)}>
        {LUCKY_TEXT.left(hms(target - now))}
      </p>
    </section>
  );
}

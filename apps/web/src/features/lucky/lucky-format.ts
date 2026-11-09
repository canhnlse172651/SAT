import { type LuckyResult, formatVnDate, formatVnTime } from '@sat/shared';
import { LUCKY_TEXT } from './lucky-text';

/** "Quay muộn lúc {HH:mm} ngày {dd/MM/yyyy}" of a missed draw held late (AC-10.6). */
export function lateLine(lateAt: string | null): string | null {
  if (!lateAt) return null;
  const d = new Date(lateAt);
  return LUCKY_TEXT.late(formatVnTime(d), formatVnDate(d));
}

/** The outcome line of a finished draw for the HV (AC-12.1). */
export function outcomeLine(r: LuckyResult): string {
  if (!r.numbers.length) return LUCKY_TEXT.noneLine;
  return r.wins.length ? LUCKY_TEXT.wonLine(r.wins.length) : LUCKY_TEXT.lostLine;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "hh:mm:ss" left, never below 0 (AC-6.2). */
export function hms(msLeft: number): string {
  const s = Math.max(0, Math.ceil(msLeft / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

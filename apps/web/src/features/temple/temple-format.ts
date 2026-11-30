import { formatVnDate, formatVnTime } from '@sat/shared';

/** "dd/MM/yyyy HH:mm", Vietnam time (024 §7, AC-8.4, AC-12.2). */
export const vnStamp = (iso: string): string => {
  const d = new Date(iso);
  return `${formatVnDate(d)} ${formatVnTime(d)}`;
};

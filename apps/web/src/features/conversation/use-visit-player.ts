import { useCallback, useEffect, useRef } from 'react';
import { logEvent, platformName } from './events';
import { GAP_MS, RIGHT_MS, SPEECH_GUARD_MS } from './use-turn-player';
import { hvLine, useVisitStore } from './visit-store';
import { speak, stopSpeech } from './speech';

/**
 * The timing of one visit in `useVisitStore` (022 REQ-5, REQ-8, REQ-26; the S30 rules of `useTurnPlayer`): the other
 * side's next line at once first, right after the reading of the line before, or after a short pause; every newly shown
 * line — the other side's or the HV's, the chosen task too (AC-26.5) — read aloud with "Tự động đọc"; "Đúng" for a
 * moment, then the reply joins the dialogue.
 */
export function useVisitPlayer({
  ready,
  voice,
  autoRead,
  subject,
}: {
  ready: boolean;
  voice: SpeechSynthesisVoice | null | undefined;
  autoRead: boolean;
  /** Topic id for the speech error log (NFR-10). */
  subject: string;
}) {
  const steps = useVisitStore((s) => s.steps);
  const cursor = useVisitStore((s) => s.cursor);
  const rightAt = useVisitStore((s) => s.rightAt);
  const phase = useVisitStore((s) => s.phase);
  const lastLine = useVisitStore((s) => s.lastLine);
  const speaking = useVisitStore((s) => s.speaking);
  const lastEnded = useVisitStore((s) => s.lastEnded);
  const runKey = useVisitStore((s) => s.runKey);
  const reveal = useVisitStore((s) => s.reveal);
  const confirmRight = useVisitStore((s) => s.confirmRight);

  const failed = useCallback(
    (key: string) => {
      useVisitStore.getState().speechFailed(key);
      if (subject)
        void logEvent({ type: 'speakError', situationId: subject, platform: platformName() });
    },
    [subject],
  );
  /** "Nghe" / "Nghe chậm" of a line of the dialogue (AC-8.1, AC-8.2). */
  const listen = useCallback(
    (step: number, rate: number) => {
      const st = useVisitStore.getState();
      const s = st.steps[step];
      const z = s?.kind === 'say' ? s.z : hvLine(s, st.said[step]);
      if (!z || !voice) return;
      st.setSpeaking(step);
      speak(z.hanzi, voice, rate, {
        end: () => useVisitStore.getState().speechEnded(step),
        error: () => {
          failed(String(step));
          useVisitStore.getState().speechEnded(step);
        },
      });
    },
    [voice, failed],
  );
  /** "Nghe" of a model line or a word of "Tổng kết" (AC-9.4). */
  const speakText = useCallback(
    (text: string, key: string) => {
      if (!voice) return;
      speak(text, voice, 1, { error: () => failed(key) });
    },
    [voice, failed],
  );

  // the line that just appeared is read aloud with "Tự động đọc" (AC-8.3, AC-26.5)
  const lastShown = useRef('');
  useEffect(() => {
    if (!ready || phase !== 'play' || lastLine === null) return;
    const key = `${runKey}:${lastLine}`;
    if (key === lastShown.current) return;
    lastShown.current = key;
    if (autoRead) listen(lastLine, 1);
  }, [ready, lastLine, phase, autoRead, listen, runKey]);

  // the other side's next line: at once first, after the reading of the line before, or after a short pause (AC-5.3)
  const voiceKnown = voice !== undefined;
  useEffect(() => {
    if (!ready || phase !== 'play' || rightAt !== null || !voiceKnown) return;
    if (steps[cursor]?.kind !== 'say') return;
    if (lastLine === null) {
      reveal();
      return;
    }
    if (autoRead && lastEnded === lastLine) {
      reveal();
      return;
    }
    const wait = autoRead && speaking === lastLine ? SPEECH_GUARD_MS : GAP_MS;
    const timer = window.setTimeout(reveal, wait);
    return () => window.clearTimeout(timer);
  }, [
    steps,
    cursor,
    ready,
    phase,
    rightAt,
    voiceKnown,
    lastLine,
    autoRead,
    lastEnded,
    speaking,
    reveal,
  ]);

  // "Đúng" shows for a moment, then the reply joins the dialogue (AC-6.1)
  useEffect(() => {
    if (rightAt === null) return;
    stopSpeech();
    const timer = window.setTimeout(confirmRight, RIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [rightAt, confirmRight]);

  return { listen, speakText };
}

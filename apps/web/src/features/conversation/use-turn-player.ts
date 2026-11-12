import type { ConvScript } from '@sat/shared';
import { useCallback, useEffect, useRef } from 'react';
import { logEvent, platformName } from './events';
import { useSceneStore } from './scene-store';
import { speak, stopSpeech } from './speech';

/** Pause before the other role's next line when nothing is read aloud (AC-5.3: 0,8 – 1,5 s). */
export const GAP_MS = 1000;
/** "Đúng" stays on the picked reply before the line joins the dialogue (AC-6.1: 0,5 – 1 s). */
export const RIGHT_MS = 700;
/** A reading that never reports its end (blocked autoplay) does not hold the dialogue longer than this. */
export const SPEECH_GUARD_MS = 8000;

/**
 * The timing of one script in `useSceneStore` (022 REQ-5, REQ-8; S30 and, per stage, S31 — AC-17.5): the other role's
 * next line at once first, after the reading of the line before, or after a short pause; the newly shown line read
 * aloud with "Tự động đọc"; "Đúng" for a moment, then the reply joins the dialogue. `hold` keeps the next line back
 * while a scripted move runs (S31). `runKey` changes for every new run of a script.
 */
export function useTurnPlayer({
  script,
  ready,
  who,
  voice,
  autoRead,
  hold = false,
  runKey,
  subject,
}: {
  script: ConvScript | null;
  ready: boolean;
  /** The other role's name, read with each of its lines to screen readers (AC-13.3). */
  who: string;
  voice: SpeechSynthesisVoice | null | undefined;
  autoRead: boolean;
  hold?: boolean;
  runKey: string;
  /** Situation / stage id for the speech error log (NFR-10). */
  subject: string;
}) {
  const cursor = useSceneStore((s) => s.cursor);
  const rightAt = useSceneStore((s) => s.rightAt);
  const phase = useSceneStore((s) => s.phase);
  const speaking = useSceneStore((s) => s.speaking);
  const lastEnded = useSceneStore((s) => s.lastEnded);
  const reveal = useSceneStore((s) => s.reveal);
  const confirmRight = useSceneStore((s) => s.confirmRight);

  const listen = useCallback(
    (line: number, rate: number) => {
      const l = script?.lines[line];
      if (!l || !voice) return;
      useSceneStore.getState().setSpeaking(line);
      speak(l.hanzi, voice, rate, {
        end: () => useSceneStore.getState().speechEnded(line),
        error: () => {
          useSceneStore.getState().speechFailed(String(line));
          useSceneStore.getState().speechEnded(line);
          if (subject)
            void logEvent({ type: 'speakError', situationId: subject, platform: platformName() });
        },
      });
    },
    [script, voice, subject],
  );
  const speakText = useCallback(
    (text: string, key: string) => {
      if (!voice) return;
      speak(text, voice, 1, {
        error: () => {
          useSceneStore.getState().speechFailed(key);
          if (subject)
            void logEvent({ type: 'speakError', situationId: subject, platform: platformName() });
        },
      });
    },
    [voice, subject],
  );

  // the line that just appeared is read aloud with "Tự động đọc" (AC-8.3)
  const lastShown = useRef('');
  useEffect(() => {
    if (!ready || phase !== 'play' || cursor === 0) return;
    const key = `${runKey}:${cursor - 1}`;
    if (key === lastShown.current) return;
    lastShown.current = key;
    if (autoRead) listen(cursor - 1, 1);
  }, [ready, cursor, phase, autoRead, listen, runKey]);

  // the other role's next line: at once first, after the reading of the line before, or after a short pause (AC-5.3)
  const voiceKnown = voice !== undefined;
  useEffect(() => {
    if (!ready || !script || phase !== 'play' || rightAt !== null || !voiceKnown || hold) return;
    const next = script.lines[cursor];
    if (!next || next.speaker !== 'other') return;
    if (cursor === 0) {
      reveal(who);
      return;
    }
    if (autoRead && lastEnded === cursor - 1) {
      reveal(who);
      return;
    }
    const wait = autoRead && speaking === cursor - 1 ? SPEECH_GUARD_MS : GAP_MS;
    const timer = window.setTimeout(() => reveal(who), wait);
    return () => window.clearTimeout(timer);
  }, [
    script,
    who,
    phase,
    cursor,
    rightAt,
    autoRead,
    speaking,
    lastEnded,
    reveal,
    voiceKnown,
    ready,
    hold,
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

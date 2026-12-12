import {
  OPTION_LETTERS,
  QUIZ_MESSAGES,
  QUIZ_RULES,
  type QuizLifeline,
  formatNumber,
} from '@sat/shared';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Button, ConfirmDialog } from '../../components';
import { playAudio } from '../game/audio';
import { HelpDialog } from './HelpDialog';
import { effect } from './quiz-sound';
import { useQuizStore } from './quiz-store';
import { usePanelFocus } from './use-panel-focus';

const KEYS: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };

/** Whole seconds left on the system's clock, ticking locally from when the view arrived (NFR-4). */
function useSecondsLeft(remainingMs: number | null, receivedAt: number): number | null {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    if (remainingMs === null) return;
    // perf plan 7: one update right after each whole second turns (not 5 a second) — the panel renders once a second, and
    // a late timer on a slow phone never shows a stale number longer than it has to
    let timer = 0;
    const next = () => {
      const t = performance.now();
      setNow(t);
      const leftMs = remainingMs - Math.max(0, t - receivedAt);
      if (leftMs <= 0) return;
      const toBoundary = leftMs - Math.floor(leftMs / 1000) * 1000;
      timer = window.setTimeout(next, Math.max(10, toBoundary + 5));
    };
    next();
    return () => window.clearTimeout(timer);
  }, [remainingMs, receivedAt]);
  if (remainingMs === null) return null;
  return Math.max(0, Math.ceil((remainingMs - Math.max(0, now - receivedAt)) / 1000));
}

/**
 * A question of the round (018 REQ-7 – REQ-9, REQ-11, REQ-16, REQ-17): "Câu {i}/20", "Sai {w}/2", "Cược: {b} xu", the 30 s
 * countdown and "Trợ giúp" top right (its popup holds "50:50" and "Bỏ qua câu hỏi"), the question bar, answers A – D in a
 * 2 × 2 grid (tap, click, keys 1 – 4 / A – D), "Dừng chơi" and "Câu tiếp" / "Xem kết quả". The colours of right and wrong
 * come only from the system's grading.
 */
export function QuestionPanel({ tools }: { tools: ReactNode }) {
  const round = useQuizStore((s) => s.round);
  const receivedAt = useQuizStore((s) => s.receivedAt);
  const pending = useQuizStore((s) => s.pending);
  const failedAnswer = useQuizStore((s) => s.failedAnswer);
  const fiftyFailed = useQuizStore((s) => s.fiftyFailed);
  const skipFailed = useQuizStore((s) => s.skipFailed);
  const sound = useQuizStore((s) => s.sound);
  const answer = useQuizStore((s) => s.answer);
  const retryAnswer = useQuizStore((s) => s.retryAnswer);
  const next = useQuizStore((s) => s.next);
  const ready = useQuizStore((s) => s.ready);
  const fifty = useQuizStore((s) => s.fifty);
  const skip = useQuizStore((s) => s.skip);
  const quit = useQuizStore((s) => s.quit);
  const showResult = useQuizStore((s) => s.showResult);
  const roundOpenNotice = useQuizStore((s) => s.betNotice === QUIZ_MESSAGES.roundOpen);
  const [quitOpen, setQuitOpen] = useState(false);
  /** The popup was opened for this question (key), and whether the question was still open then (AC-16.4, AC-16.5). */
  const [help, setHelp] = useState<{ key: string; whileOpen: boolean } | null>(null);
  const q = round?.question;
  const graded = q?.graded ?? null;
  const left = useSecondsLeft(q?.remainingMs ?? null, receivedAt);
  const bar = usePanelFocus<HTMLDivElement>(`q-${round?.roundId}-${round?.i}`);
  const asked = useRef('');

  const open = round?.status === 'active' && !!q && !graded && !q.pendingAudio;
  // AC-16.5: opened on an open question, the popup closes when its clock reaches 0 (or it is graded); a new question closes it
  const qKey = `${round?.roundId}-${round?.i}`;
  const helpOpen = help !== null && help.key === qKey && (!help.whileOpen || (open && left !== 0));
  const locked = !open || pending !== null || quitOpen || helpOpen;

  // AC-5.5: a listening question plays its word; not playable within 2 s → asked by meaning, its 30 s start then
  useEffect(() => {
    if (!round || !q?.pendingAudio) return;
    const key = `${round.roundId}-${round.i}`;
    if (asked.current === key) return;
    asked.current = key;
    if (!sound || !q.prompt.audioUrl) void ready(false);
    else void playAudio(q.prompt.audioUrl).then((ok) => ready(ok));
  }, [round, q, sound, ready]);

  // AC-7.4: at 0 the device reports the timeout; the system grades it (retried while the system says "not yet")
  useEffect(() => {
    if (left !== 0 || !open || pending !== null) return;
    const timer = setTimeout(() => void answer(null), 250);
    return () => clearTimeout(timer);
  }, [left, open, pending, answer, receivedAt]);

  // AC-13.2 ticks in the last 5 s; AC-14.2 "Còn 10 giây" for screen readers
  useEffect(() => {
    if (!open || left === null) return;
    if (left >= 1 && left <= 5) effect('tick');
  }, [left, open]);
  const announce = open && left !== null && left > 0 && left <= 10 ? QUIZ_MESSAGES.tenSeconds : '';

  // AC-13.2: effects of grading and of the round's end
  const gradedKey = graded ? `${round?.roundId}-${round?.i}-${graded.result}-${round?.status}` : '';
  useEffect(() => {
    if (!gradedKey || !round) return;
    if (round.status === 'won') effect('win');
    else if (round.status === 'lost') effect('lose');
    else if (graded?.result === 'correct') effect('right');
    else effect(graded?.result === 'timeout' ? 'timeout' : 'wrong');
    // only when a new grading arrives
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradedKey]);

  // AC-7.2, AC-14.1: keys 1 – 4 and A – D answer while the question is open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (locked || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      const choice = KEYS[e.key.toLowerCase()];
      if (choice === undefined || q?.hidden.includes(choice)) return;
      e.preventDefault();
      void answer(choice);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locked, q, answer]);

  if (!round || !q) return null;
  const pinyinOptions = q.type === 'hanziToPinyin';
  const ended = round.status !== 'active';

  return (
    <div className="quiz-panel quiz-question">
      <div className="quiz-panel__body">
        <div className="quiz-panel__top">
          <span className="quiz-chip">Câu {round.i + 1}/20</span>
          <span className="quiz-chip">
            Sai {Math.min(round.wrong, QUIZ_RULES.maxWrong + 1)}/{QUIZ_RULES.maxWrong}
          </span>
          <span className="quiz-chip">Cược: {formatNumber(round.bet)} xu</span>
          {/* AC-4.3, AC-12.4: the new balance right after the bet (and after a win), from the round's own view */}
          <span className="quiz-chip quiz-chip--balance">
            {QUIZ_MESSAGES.balance(round.balance)}
          </span>
          <span className="quiz-panel__end">
            <span
              className={left !== null && left <= 5 ? 'quiz-timer quiz-timer--low' : 'quiz-timer'}
              aria-label={left === null ? 'Đồng hồ' : `Còn ${left} giây`}
            >
              {left ?? (graded ? '–' : QUIZ_RULES.questionMs / 1000)}
            </span>
            {/* AC-16.1: top right of the question panel */}
            <Button
              variant="outline"
              className="quiz-help-button"
              aria-haspopup="dialog"
              onClick={() => setHelp({ key: qKey, whileOpen: open })}
            >
              {QUIZ_MESSAGES.helpTitle}
            </Button>
          </span>
        </div>
        {/* AC-11.7: the bet of this tab met the open round of another tab or device — that round is shown */}
        {roundOpenNotice && (
          <p className="quiz-notice" role="alert">
            {QUIZ_MESSAGES.roundOpen}
          </p>
        )}
        <div ref={bar} tabIndex={-1} className="quiz-bar" aria-live="off">
          {!graded && q.type === 'meaningToHanzi' && (
            <p className="quiz-bar__prompt">Chọn chữ Hán của: {q.prompt.meaning}</p>
          )}
          {!graded && q.type === 'hanziToPinyin' && (
            <p className="quiz-bar__prompt">
              <span lang="zh-Hans" className="quiz-han quiz-han--bar">
                {q.prompt.hanzi}
              </span>{' '}
              · Chọn pinyin đúng
            </p>
          )}
          {!graded && q.type === 'listenToHanzi' && (
            <p className="quiz-bar__prompt">
              Nghe và chọn chữ Hán{' '}
              <Button
                size="sm"
                variant="outline"
                disabled={!sound || !q.prompt.audioUrl || q.pendingAudio}
                onClick={() => q.prompt.audioUrl && void playAudio(q.prompt.audioUrl)}
              >
                Nghe lại
              </Button>
            </p>
          )}
          {graded && (
            <p className="quiz-bar__word">
              {graded.result === 'timeout' && <strong>{QUIZ_MESSAGES.timeUp} </strong>}
              {graded.result === 'skipped' && <strong>{QUIZ_MESSAGES.skipped} </strong>}
              <span lang="zh-Hans" className="quiz-han">
                {graded.word.hanzi}
              </span>{' '}
              · <span lang="zh-Latn-pinyin">{graded.word.pinyin}</span> · {graded.word.meaning}
            </p>
          )}
        </div>
        <div className="quiz-answers" role="group" aria-label="Đáp án">
          {q.options.map((text, k) => {
            const letter = OPTION_LETTERS[k] ?? 'A';
            const hidden = q.hidden.includes(k);
            const cls = ['quiz-answer'];
            if (graded?.correctIndex === k) cls.push('quiz-answer--right');
            else if (graded && graded.choice === k) cls.push('quiz-answer--wrong');
            else if (!graded && pending === k) cls.push('quiz-answer--chosen');
            if (hidden) cls.push('quiz-answer--hidden');
            return (
              <button
                key={k}
                type="button"
                className={cls.join(' ')}
                aria-label={`Đáp án ${letter}: ${text}`}
                aria-hidden={hidden || undefined}
                aria-pressed={graded ? graded.choice === k : pending === k}
                disabled={hidden || locked}
                tabIndex={hidden ? -1 : undefined}
                onClick={() => void answer(k)}
              >
                <span className="quiz-answer__letter">{letter}:</span>{' '}
                <span
                  lang={pinyinOptions ? 'zh-Latn-pinyin' : 'zh-Hans'}
                  className={pinyinOptions ? 'quiz-pinyin' : 'quiz-han'}
                >
                  {text}
                </span>
              </button>
            );
          })}
        </div>
        {failedAnswer && (
          <p className="err-msg" role="alert">
            {QUIZ_MESSAGES.answerFailed}{' '}
            <Button size="sm" variant="outline" onClick={() => void retryAnswer()}>
              Thử lại
            </Button>
          </p>
        )}
        {fiftyFailed && (
          <p className="err-msg" role="alert">
            {QUIZ_MESSAGES.fiftyFailed}
          </p>
        )}
        {skipFailed && (
          <p className="err-msg" role="alert">
            {QUIZ_MESSAGES.skipFailed}
          </p>
        )}
        <p className="sr-only" aria-live="assertive">
          {announce}
        </p>
      </div>
      <div className="quiz-panel__foot">
        {!ended && (
          <Button variant="ghost" onClick={() => setQuitOpen(true)}>
            Dừng chơi
          </Button>
        )}
        <span className="quiz-panel__gap" />
        {tools}
        {ended ? (
          <Button onClick={showResult}>Xem kết quả</Button>
        ) : (
          graded && <Button onClick={() => void next()}>Câu tiếp</Button>
        )}
      </div>
      <HelpDialog
        open={helpOpen}
        used={{ fifty: round.fiftyUsed, skip: round.skipUsed }}
        closed={!open}
        busy={pending !== null}
        onClose={() => setHelp(null)}
        onUse={(id: QuizLifeline) => {
          setHelp(null);
          void (id === 'fifty' ? fifty() : skip());
        }}
      />
      <ConfirmDialog
        open={quitOpen}
        title="Dừng chơi"
        message={QUIZ_MESSAGES.quitQuestion(round.bet)}
        tone="danger"
        cancelLabel="Ở lại"
        confirmLabel="Dừng chơi"
        onCancel={() => setQuitOpen(false)}
        onConfirm={() => {
          setQuitOpen(false);
          void quit();
        }}
      />
    </div>
  );
}

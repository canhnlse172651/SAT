import { type AnswerGraded, GAME_RULES, type RunStarted, type SimpleQuestion } from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { SCREENS } from '../../app/screens';
import { Button, HanziText, PinyinText } from '../../components';
import { playAudio } from './audio';
import { useGameStore } from './game-store';
import { ResultPanel } from './ResultPanel';
import { useRunStore } from './run-store';
import { openStore } from '../store/store-opener';

const GAME_PATH = SCREENS.find((s) => s.id === 'S22')?.path ?? '/tu-hoc/tro-choi';
const RETRY_TEXT = 'Chưa gửi được câu trả lời. Vui lòng thử lại.';

const isSimple = (q: RunStarted['questions'][number]): q is SimpleQuestion => 'prompt' in q;

/** One question's state: answering, waiting for the server, kept for "Thử lại", or graded (plan §4.2). */
type Step =
  | { kind: 'ask' }
  | { kind: 'sending'; choice: number; answerId: string }
  | { kind: 'retry'; choice: number; answerId: string }
  | { kind: 'graded'; choice: number; graded: AnswerGraded };

/**
 * S23 Chế độ đơn giản (017 REQ-12, AC-12.1 – AC-12.4, AC-12.8, AC-12.9): 10 questions with three answer buttons, no 3D
 * and no continuous motion. Nothing is marked until the server graded the answer; a lost answer keeps the question with
 * "Thử lại" (same choice and answerId). The result is the panel of AC-6.4 without distance, coins picked up or record.
 */
export function SimpleRun({ run }: { run: RunStarted }) {
  const navigate = useNavigate();
  const current = useRunStore((s) => s.run);
  const beginSimple = useRunStore((s) => s.beginSimple);
  const answer = useRunStore((s) => s.answer);
  const finishSimple = useRunStore((s) => s.finishSimple);
  const graded = useRunStore((s) => s.graded);
  const submit = useRunStore((s) => s.submit);
  const outcome = useRunStore((s) => s.outcome);
  const resend = useRunStore((s) => s.resend);
  const sound = useRunStore((s) => s.sound);
  const startGame = useGameStore((s) => s.start);
  const starting = useGameStore((s) => s.starting);
  const startError = useGameStore((s) => s.startError);
  const questions = run.questions.filter(isSimple);
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<Step>({ kind: 'ask' });
  // a listening question whose audio could not play is asked by its meaning (AC-5.6)
  const [byMeaning, setByMeaning] = useState(false);
  const [over, setOver] = useState(false);
  const startedAt = useRef(0);
  const nextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = performance.now();
    beginSimple(run);
  }, [run, beginSimple]);

  // AC-12.3: the keyboard goes on with "Câu tiếp" / "Xem kết quả" once the answer is marked
  useEffect(() => {
    if (step.kind === 'graded') nextRef.current?.querySelector('button')?.focus();
  }, [step.kind]);

  if (current?.runId !== run.runId) return null;
  const q = questions[index];

  const end = (reason: 'simpleDone' | 'ended') => {
    setOver(true);
    void finishSimple(reason, Math.round(performance.now() - startedAt.current));
  };

  const send = async (choice: number, answerId: string) => {
    if (!q) return;
    setStep({ kind: 'sending', choice, answerId });
    const listen = q.type === 'listenToHanzi';
    const reply = await answer({
      i: q.i,
      choice,
      answerId,
      ...(listen ? { variant: byMeaning ? ('meaning' as const) : ('listen' as const) } : {}),
    });
    if (reply.kind === 'graded') setStep({ kind: 'graded', choice, graded: reply.graded });
    else if (reply.kind === 'retry') setStep({ kind: 'retry', choice, answerId });
    else setOver(true);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      end('simpleDone');
      return;
    }
    setIndex(index + 1);
    setStep({ kind: 'ask' });
    setByMeaning(false);
  };

  const listen = async () => {
    const url = q?.prompt.audioUrl;
    if (!url || !(await playAudio(url))) setByMeaning(true);
  };

  if (over || !q) {
    const right = graded.filter((g) => g.correct).length;
    return (
      <ResultPanel
        distance={null}
        coins={null}
        correct={right}
        asked={graded.length}
        review={graded.map((g) => ({ word: g.word, correct: g.correct }))}
        submit={submit}
        outcome={outcome}
        error={startError}
        busy={starting}
        onRetry={() => void resend()}
        onAgain={() => void startGame('simple', sound)}
        onHome={() => void navigate(GAME_PATH)}
        onStore={() => openStore(navigate, 'result')}
      />
    );
  }

  const locked = step.kind !== 'ask';
  const result = step.kind === 'graded' ? step.graded : null;
  const asMeaning = q.type === 'meaningToHanzi' || (q.type === 'listenToHanzi' && byMeaning);
  const last = index + 1 >= questions.length;

  return (
    <div className="simple-run">
      <div className="simple-run__bar">
        <p className="simple-run__count">
          Câu {index + 1}/{questions.length}
        </p>
        <Button variant="outline" onClick={() => end('ended')} disabled={step.kind === 'sending'}>
          Kết thúc lượt
        </Button>
      </div>

      <div className="simple-run__prompt" aria-live="polite">
        {asMeaning ? (
          <p>Chọn chữ Hán của: {q.prompt.meaning}</p>
        ) : q.type === 'hanziToPinyin' ? (
          <p>
            <HanziText size="lg">{q.prompt.hanzi ?? ''}</HanziText> · Chọn pinyin đúng
          </p>
        ) : (
          <>
            <p>Nghe và chọn chữ Hán</p>
            <Button variant="outline" onClick={() => void listen()}>
              Nghe
            </Button>
          </>
        )}
      </div>

      <div className="simple-run__options" role="group" aria-label="Đáp án">
        {q.options.map((text, i) => {
          const isRight = result !== null && result.correctIndex === i;
          const isWrong =
            result !== null && !result.correct && step.kind === 'graded' && step.choice === i;
          return (
            <button
              key={i}
              type="button"
              className={[
                'simple-run__option',
                isRight && 'simple-run__option--right',
                isWrong && 'simple-run__option--wrong',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={locked}
              aria-pressed={locked && 'choice' in step ? step.choice === i : undefined}
              onClick={() => void send(i, crypto.randomUUID())}
            >
              {q.type === 'hanziToPinyin' ? (
                <PinyinText tone="brand">{text}</PinyinText>
              ) : (
                <HanziText size="lg">{text}</HanziText>
              )}
              {isRight && <span className="sr-only"> (đáp án đúng)</span>}
              {isWrong && <span className="sr-only"> (bạn chọn, sai)</span>}
            </button>
          );
        })}
      </div>

      <div className="simple-run__feedback" aria-live="polite">
        {result &&
          (result.correct ? (
            <p className="simple-run__right">Đúng! +{GAME_RULES.xuPerCorrect} xu</p>
          ) : (
            <p className="simple-run__word">
              <HanziText>{result.word.hanzi}</HanziText> ·{' '}
              <PinyinText>{result.word.pinyin}</PinyinText> · {result.word.meaning}
            </p>
          ))}
        {step.kind === 'sending' && <p className="small muted">Đang chấm…</p>}
      </div>
      {step.kind === 'retry' && (
        <div className="simple-run__retry">
          <p className="err-msg" role="alert">
            {RETRY_TEXT}
          </p>
          <Button variant="outline" onClick={() => void send(step.choice, step.answerId)}>
            Thử lại
          </Button>
        </div>
      )}
      <div ref={nextRef} className="simple-run__next">
        {result && <Button onClick={next}>{last ? 'Xem kết quả' : 'Câu tiếp'}</Button>}
      </div>
    </div>
  );
}

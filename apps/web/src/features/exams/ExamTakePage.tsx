import {
  EXAM_ERROR_CODES as E,
  EXAM_MESSAGES as M,
  type LearnerExamView,
  formatCountdown,
  formatPoints,
  formatSpent,
  formatVnDateTime,
  formatVnHms,
  learnAnswerState,
  unfinishedLine,
} from '@sat/shared';
import { useEffect, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useParams, useSearchParams } from 'react-router';
import { Button, ConfirmDialog, Dialog, ErrorState, Icon, Skeleton } from '../../components';
import { useShellFocus } from '../../layouts/shell-focus';
import { ShellHeaderExtra } from '../../layouts/shell-header';
import { WIDE_QUERY, useMediaQuery } from '../../lib/use-media-query';
import { NOT_FOUND_PATH } from '../../lib/home-path';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { QuestionView } from '../exercises/QuestionView';
import { ReviewRowView } from '../exercises/ReviewPage';
import { useToastStore } from '../toast/toast-store';
import { useLearnExamsStore } from './learn-exams-store';
import { CheerChibi } from './CheerChibi';
import { Lobby } from './Lobby';
import { RESULT_PARAM, myExamsPath } from './paths';
import { serverNow, useServerNow } from './server-clock';
import '../classes/classes.css';
import '../exercises/question-view.css';
import './exams.css';

const BOARD = {
  complete: 'đã hoàn thành',
  partial: 'trả lời một phần',
  none: 'chưa trả lời',
} as const;
const MIN = 60_000;
/** AC-10.6 */
const EXIT = {
  title: 'Thoát bài thi?',
  message:
    'Đồng hồ vẫn chạy khi bạn thoát. Bạn có thể quay lại làm tiếp trước khi hết giờ; khi hết giờ, bài được nộp tự động.',
} as const;

/** S08 Làm bài thi (REQ-9 … REQ-12) and its result (REQ-14). */
export function ExamTakePage() {
  const { examId = '' } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // "Xem kết quả" (S07, the time-up notice) goes straight to the result; a bare reopen of an automatic
  // submission first says so (AC-12.3).
  const [seenAuto, setSeenAuto] = useState(params.has(RESULT_PARAM));
  const st = useLearnExamsStore;
  const view = st((s) => s.view);
  const viewStatus = st((s) => s.viewStatus);
  const viewError = st((s) => s.viewError);
  const attempt = st((s) => s.attempt);
  const [ready, setReady] = useState<{ id: string; phase: 'doing' | 'other' } | null>(null);
  const phase = ready?.id === examId ? ready.phase : 'loading';
  const setPhase = (p: 'doing' | 'other') => setReady({ id: examId, phase: p });
  useDocumentTitle(view?.exam.name ?? 'Làm bài thi');

  useEffect(() => {
    let live = true;
    const settle = (p: 'doing' | 'other') => setReady({ id: examId, phase: p });
    void (async () => {
      const v = await st.getState().loadView(examId);
      if (!live || !v) return;
      if (v.attempt?.status === 'doing') {
        const err = await st.getState().open(examId);
        if (!live) return;
        if (!err) {
          settle('doing');
          return;
        }
        await st.getState().loadView(examId, true);
      }
      if (live) settle('other');
    })();
    return () => {
      live = false;
      st.getState().leave();
    };
  }, [examId, st]);

  if (viewStatus === 'error' && viewError?.status === 404) return <NotFoundPage />;
  if (viewStatus === 'error' && !view) return <ErrorState title="Không tải được bài thi." />;
  if (phase === 'loading' || !view || view.exam.id !== examId) return <Skeleton height={320} />;
  if (phase === 'doing' && attempt?.examId === examId)
    return (
      <Attempt
        name={view.exam.name}
        onResult={() => {
          setSeenAuto(true);
          void st
            .getState()
            .loadView(examId, true)
            .then(() => setPhase('other'));
        }}
      />
    );
  const r = view.result;
  if (r?.kind === 'submitted' && r.auto && !seenAuto)
    return (
      <div className="xm-take" data-screen="S08">
        <ShellHeaderExtra>
          <span className="xm-head">
            <span className="xm-head__name">{view.exam.name}</span>
            <span className="xm-timer xm-timer--danger" role="timer" aria-label="Thời gian còn lại">
              <Icon name="clock" size={16} />
              00:00
            </span>
          </span>
        </ShellHeaderExtra>
        <div className="cls-callout cls-callout--warn xm-take__notice" role="alert">
          <p className="strong">{M.autoSubmitted(new Date(r.submittedAt))}</p>
          <p>Mọi ô trả lời đã khóa.</p>
          <Button onClick={() => setSeenAuto(true)}>Xem kết quả</Button>
        </div>
      </div>
    );
  return (
    <Outcome
      view={view}
      onStarted={() => setPhase('doing')}
      onNotFound={() => navigate(NOT_FOUND_PATH)}
    />
  );
}

/** No attempt in progress: the lobby (open exam), the result (AC-14.1 … AC-14.5), or the current state (AC-8.4). */
function Outcome({
  view,
  onStarted,
  onNotFound,
}: {
  view: LearnerExamView;
  onStarted: () => void;
  onNotFound: () => void;
}) {
  const navigate = useNavigate();
  const start = useLearnExamsStore((s) => s.start);
  const loadView = useLearnExamsStore((s) => s.loadView);
  const push = useToastStore((s) => s.push);
  const [busy, setBusy] = useState(false);
  const r = view.result;

  // AC-14.2 → AC-14.3: the answers appear once the exam is closed and every attempt submitted.
  useEffect(() => {
    if (r?.kind !== 'submitted' || r.revealed) return;
    const t = setInterval(() => void loadView(view.exam.id, true), 30_000);
    return () => clearInterval(t);
  }, [r, view.exam.id, loadView]);

  if (!r && view.canStart)
    return (
      <Lobby
        exam={view.exam}
        busy={busy}
        onBack={() => navigate(myExamsPath)}
        onStart={() => {
          setBusy(true);
          void start(view.exam.id).then((err) => {
            setBusy(false);
            if (!err) return onStarted();
            if (err.status === 404) return onNotFound();
            if (err.code !== E.EXAM_SUBMITTED)
              push(err.status ? err.message : 'Mất kết nối — hãy thử lại.', 'warn');
            navigate(myExamsPath);
          });
        }}
      />
    );
  const back = (
    <Link className="btn btn--primary btn--block" to={myExamsPath}>
      Về danh sách bài thi
    </Link>
  );
  if (!r)
    return (
      <div className="hv-pad xm-result" data-screen="S08">
        <h1 className="ex-learn__title">{view.exam.name}</h1>
        <p role="status">Bài thi không còn mở để bắt đầu.</p>
        {back}
      </div>
    );
  if (r.kind === 'noShow')
    return (
      <div className="hv-pad xm-result" data-screen="S08">
        <p className="small muted">{view.exam.name}</p>
        <p className="xm-score">
          0<small>/100</small>
        </p>
        <p className="strong">{M.noShow}</p>
        {back}
      </div>
    );
  if (r.kind === 'closed')
    return (
      <div className="hv-pad xm-result" data-screen="S08">
        <p className="small muted">{view.exam.name}</p>
        <p className="strong">{M.closedNoResult}</p>
        {back}
      </div>
    );
  const at = new Date(r.submittedAt);
  return (
    <div className="hv-pad xm-result" data-screen="S08">
      <h1 className="ex-learn__title">{view.exam.name}</h1>
      <p className="small">
        Đã nộp lúc {formatVnDateTime(at)}{' '}
        {r.auto && <span className="chip chip--pending">{M.autoLabel}</span>}
      </p>
      <p className="xm-score" aria-label={`${r.percent}/100`}>
        {r.percent}
        <small>/100</small>
      </p>
      <p>
        {formatPoints(r.score)} / {formatPoints(r.maxScore)} điểm
      </p>
      <p className="small muted">
        Thời gian làm bài: {formatSpent(at.getTime() - Date.parse(r.startedAt))}
      </p>
      <p className="small muted">{M.oneAttemptDone}</p>
      {r.revealed ? (
        <>
          <h2 className="ex-review__title">Từng câu · đáp án và giải thích</h2>
          <ol className="ex-review__rows">
            {r.rows.map((row) => (
              <ReviewRowView key={row.n} row={row} />
            ))}
          </ol>
        </>
      ) : (
        <p className="cls-callout" role="note">
          {M.revealLater(new Date(view.exam.closesAt))}
        </p>
      )}
      {back}
    </div>
  );
}

/** The timed attempt (REQ-9 … REQ-12). */
function Attempt({ name, onResult }: { name: string; onResult: () => void }) {
  const now = useServerNow(500);
  const st = useLearnExamsStore;
  const attempt = st((s) => s.attempt);
  const endsAt = st((s) => s.endsAt);
  const answers = st((s) => s.answers);
  const index = st((s) => s.index);
  const pending = st((s) => s.pending);
  const saveState = st((s) => s.saveState);
  const savedAt = st((s) => s.savedAt);
  const held = st((s) => s.held);
  const removed = st((s) => s.removed);
  const autoAt = st((s) => s.autoAt);
  const done = st((s) => s.done);
  const submitting = st((s) => s.submitting);
  const submitOffline = st((s) => s.submitOffline);
  const { answer, go, submit, timeUp, poll, open } = st.getState();
  const push = useToastStore((s) => s.push);
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const warned = useRef<{ w5: boolean; w1: boolean } | null>(null);

  const left = endsAt - now.getTime();
  // AC-9.4: each notice once; a mark already passed when the attempt started is skipped.
  if (warned.current === null) {
    const start = endsAt - serverNow().getTime();
    warned.current = { w5: start <= 5 * MIN, w1: start <= MIN };
  }
  useEffect(() => {
    const w = warned.current;
    if (!w || autoAt || done) return;
    if (!w.w5 && left <= 5 * MIN && left > MIN) {
      w.w5 = true;
      push(M.warn5, 'warn');
    }
    if (!w.w1 && left <= MIN && left > 0) {
      w.w1 = w.w5 = true;
      push(M.warn1, 'warn');
    }
    // The confirmation closes by itself (it only shows while time is left).
    if (left <= 0) void timeUp();
  }, [left, autoAt, done, push, timeUp]);

  useEffect(() => {
    const t = setInterval(() => void poll(), 5_000);
    return () => clearInterval(t);
  }, [poll]);
  useEffect(() => {
    if (done) onResult();
  }, [done, onResult]);

  // V26-4 (AC-9.6, AC-9.11): the exam mode lasts while the attempt is in progress here.
  const inProgress = !autoAt && !done;
  useShellFocus(inProgress);
  // V26-7 (AC-9.13 … AC-9.16): from 1024 px the top bar, the left panel and the question card; below it the V26-4 bars.
  const wide = useMediaQuery(WIDE_QUERY);

  // AC-10.6 … AC-10.9: every way out of S08 (the "Thoát" button, the browser / phone back action) asks first; confirming
  // leaves without a second warning (AC-10.7). Unsaved answers are named in the same dialog (AC-10.5).
  const unsaved = pending.length > 0 && inProgress;
  const leaving = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      inProgress && !leaving.current && currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!unsaved) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [unsaved]);

  // NFR-11: where keyboard focus goes after moving between questions.
  const [boardOpen, setBoardOpen] = useState(false);
  const footRef = useRef<HTMLDivElement>(null);
  const posHeading = useRef<HTMLHeadingElement>(null);
  const questionRef = useRef<HTMLDivElement>(null);
  const moved = useRef<'prev' | 'next' | 'board' | null>(null);
  const count = attempt?.questions.length ?? 0;
  useEffect(() => {
    const how = moved.current;
    moved.current = null;
    if (how === 'board') questionRef.current?.focus();
    else if ((how === 'prev' && index === 0) || (how === 'next' && index >= count - 1))
      // The card heading from 1024 px (V26-7), the "Câu <n>/<tổng>" button below it.
      (posHeading.current ?? footRef.current?.querySelector<HTMLElement>('.xm-foot__pos'))?.focus();
  }, [index, count]);

  if (!attempt) return <Skeleton height={320} />;
  const qs = attempt.questions;
  const q = qs[Math.min(index, qs.length - 1)];
  const states = qs.map((x) => learnAnswerState(x, answers[x.id]));
  const unfinished = states.flatMap((s, k) => (s === 'complete' ? [] : [k + 1]));
  const frozen = !!autoAt || held || removed;
  const offline = saveState === 'offline';
  const timer = (
    <span
      className={`xm-timer${left <= MIN ? ' xm-timer--danger' : left <= 5 * MIN ? ' xm-timer--warn' : ''}`}
      role="timer"
      aria-label="Thời gian còn lại"
    >
      <Icon name="clock" size={16} />
      {autoAt ? '00:00' : formatCountdown(left)}
    </span>
  );
  const move = (to: number, how: 'prev' | 'next' | 'board') => {
    moved.current = how;
    go(to);
  };

  const wideMode = inProgress && wide;
  const answered = states.filter((x) => x === 'complete').length;
  /* AC-9.9 / AC-9.14: the same board in the phone popup and in the "Câu hỏi" card of the left panel. */
  const boardNav = (
    <nav className="ex-board xm-board" aria-label="Bảng số câu">
      {qs.map((x, k) => (
        <button
          key={x.id}
          type="button"
          className={
            'ex-board__no ex-board__no--' + states[k] + (k === index ? ' ex-board__no--now' : '')
          }
          aria-label={'Câu ' + (k + 1) + ' · ' + BOARD[states[k] ?? 'none']}
          aria-current={k === index ? 'step' : undefined}
          data-autofocus={(!wideMode && k === index) || undefined}
          onClick={() => {
            setBoardOpen(false);
            move(k, 'board');
          }}
        >
          {k + 1}
        </button>
      ))}
    </nav>
  );
  const saveStatus = (
    <p className="xm-foot__status muted" role="status" aria-live="polite">
      {offline
        ? M.unsaved(pending.length)
        : saveState === 'saving'
          ? M.saving
          : savedAt
            ? M.savedAtHms(formatVnHms(savedAt))
            : ''}
    </p>
  );
  const prevButton = (
    <Button variant="outline" disabled={index === 0} onClick={() => move(index - 1, 'prev')}>
      ‹ Câu trước
    </Button>
  );
  const nextButton = (
    <Button
      variant="outline"
      disabled={index >= qs.length - 1}
      onClick={() => move(index + 1, 'next')}
    >
      Câu sau ›
    </Button>
  );
  const submitButton = (
    <Button
      className="xm-submit"
      disabled={frozen || submitting}
      onClick={() => setConfirming(true)}
    >
      <Icon name="send" size={16} />
      Nộp bài
    </Button>
  );

  return (
    <div
      className={
        'xm-take' + (inProgress ? ' xm-take--focus' : '') + (wideMode ? ' xm-take--wide' : '')
      }
      data-screen="S08"
    >
      {wideMode ? (
        /* AC-9.13: "Thoát" and the screen name across the window. */
        <header className="xm-bar xm-bar--wide">
          <Button variant="ghost" className="xm-bar__exit" onClick={() => navigate(myExamsPath)}>
            <Icon name="back" size={18} />
            Thoát
          </Button>
          <h1 className="xm-bar__name">Làm bài thi</h1>
        </header>
      ) : inProgress ? (
        /* AC-9.7 (below 1024 px): name, countdown, "Nộp bài", "Thoát". */
        <header className="xm-bar">
          <h1 className="xm-bar__name" title={name}>
            {name}
          </h1>
          {timer}
          {/* 006 V26-27 (AC-17.1): the cheering figure right after the countdown */}
          <CheerChibi width={44} height={56} bleed={6} />
          <div className="xm-bar__acts">
            {submitButton}
            <Button
              variant="outline"
              className="xm-bar__exit"
              onClick={() => navigate(myExamsPath)}
            >
              <Icon name="logout" size={16} />
              <span className="xm-bar__exit-label">Thoát</span>
            </Button>
          </div>
        </header>
      ) : (
        <ShellHeaderExtra>
          <span className="xm-head">
            <span className="xm-head__name">{name}</span>
            {timer}
          </span>
        </ShellHeaderExtra>
      )}

      {wideMode && (
        /* AC-9.14: the left panel — name, countdown, the board with "Đã trả lời". */
        <aside className="xm-panel" aria-label="Thông tin bài thi">
          <section className="xm-panel__card">
            <h2 className="xm-panel__title">Bài thi</h2>
            <p className="xm-panel__name">{name}</p>
          </section>
          <section className="xm-panel__card">
            <h2 className="xm-panel__title">Thời gian còn lại</h2>
            <div className="xm-panel__time">
              {timer}
              <CheerChibi width={104} height={128} />
            </div>
          </section>
          <section className="xm-panel__card xm-panel__card--board">
            <h2 className="xm-panel__title">Câu hỏi</h2>
            {boardNav}
            <p className="xm-panel__count small muted">
              Đã trả lời {answered}/{qs.length} câu
            </p>
          </section>
        </aside>
      )}

      <div className={q?.type === 'reading' ? 'xm-scroll xm-scroll--reading' : 'xm-scroll'}>
        {wideMode && (
          /* AC-9.16: "Câu trước" · the heading "Câu <n>/<tổng>" · "Câu sau". */
          <div className="xm-card__head">
            {prevButton}
            <h2 className="xm-card__pos" ref={posHeading} tabIndex={-1}>
              Câu {index + 1}/{qs.length}
            </h2>
            {nextButton}
          </div>
        )}
        {autoAt && (
          <div className="cls-callout cls-callout--warn xm-take__notice" role="alert">
            <p className="strong">{M.autoSubmitted(autoAt)}</p>
            <p>Mọi ô trả lời đã khóa.</p>
            <Button onClick={onResult}>Xem kết quả</Button>
          </div>
        )}
        {!autoAt && offline && (
          <div className="cls-callout cls-callout--warn" role="alert">
            {M.offline} <strong>{M.unsaved(pending.length)}.</strong>
          </div>
        )}
        {!autoAt && held && (
          <div className="cls-callout cls-callout--warn" role="alert">
            {M.heldElsewhere}.{' '}
            <button type="button" className="link" onClick={() => void open(attempt.examId)}>
              Làm bài ở đây
            </button>
          </div>
        )}
        {!autoAt && removed && (
          <div className="cls-callout cls-callout--warn" role="alert">
            {M.removed}
          </div>
        )}
        {submitOffline && !autoAt && (
          <div className="cls-callout cls-callout--warn" role="alert">
            <p>{M.submitOffline}</p>
            <Button variant="outline" onClick={() => void submit()}>
              Thử lại
            </Button>
          </div>
        )}
        {q && (
          <div className="xm-question" ref={questionRef} tabIndex={-1}>
            <QuestionView
              q={q}
              n={String(index + 1)}
              answer={answers[q.id]}
              onAnswer={(a) => answer(q.id, a)}
              readOnly={frozen}
            />
          </div>
        )}
        {wideMode && (
          /* AC-9.16: the save state and "Nộp bài" at the foot of the card. */
          <div className="xm-card__foot">
            {saveStatus}
            {submitButton}
          </div>
        )}
      </div>

      {!wideMode && (
        /* AC-9.8 (below 1024 px): save state, "Câu <n>/<tổng>" (opens the board, AC-9.9), "Câu trước" / "Câu sau". */
        <div className="xm-foot" ref={footRef}>
          {saveStatus}
          <Button
            variant="ghost"
            className="xm-foot__pos"
            aria-haspopup="dialog"
            onClick={() => setBoardOpen(true)}
          >
            Câu {index + 1}/{qs.length}
            <Icon name="down" size={16} />
          </Button>
          <div className="xm-foot__nav">
            {prevButton}
            {nextButton}
          </div>
        </div>
      )}

      {!wideMode && (
        <Dialog open={boardOpen} onClose={() => setBoardOpen(false)} title="Bảng số câu" size="sm">
          {boardNav}
        </Dialog>
      )}
      <ConfirmDialog
        open={confirming && !autoAt && left > 0}
        title="Nộp bài thi?"
        message={
          <>
            <span>{unfinished.length ? unfinishedLine(unfinished) : M.allDone}</span>
            <br />
            <span>{M.noRedo}</span>
          </>
        }
        confirmLabel="Nộp bài"
        cancelLabel="Làm tiếp"
        onConfirm={() => {
          setConfirming(false);
          void submit();
        }}
        onCancel={() => setConfirming(false)}
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title={EXIT.title}
        message={
          <>
            <span>{EXIT.message}</span>
            {unsaved && (
              <>
                <br />
                <span>{M.leaveWarning}</span>
              </>
            )}
          </>
        }
        confirmLabel="Thoát"
        cancelLabel="Ở lại"
        onConfirm={() => {
          leaving.current = true;
          blocker.proceed?.();
        }}
        onCancel={() => blocker.reset?.()}
      />
    </div>
  );
}

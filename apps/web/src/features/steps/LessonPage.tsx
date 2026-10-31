import { type Block, type CardMark, STEP_MESSAGES as SM } from '@sat/shared';
import {
  type ReactNode,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BottomSheet, Button, Icon, TableOfContents } from '../../components';
import { StepBlocksView } from './StepBlocksView';
import { useLessonScroll } from './use-lesson-scroll';
import './lesson-page.css';

export interface LessonPageStep {
  id: string;
  title: string;
  goal: string;
  blocks: Block[];
  /** A draft step shown in a GV preview (AC-7.6): band above it, "Nháp" in the table of contents. */
  draft?: boolean;
}

export type LessonLayout = 'wide' | 'narrow';

export interface LessonPageProps {
  /** Name of the Bài. */
  title: string;
  /** `h1` on S03; a GV preview already has its own page title. */
  titleTag?: 'h1' | 'p';
  steps: readonly LessonPageStep[];
  /** `wide` = "Mục lục" sidebar (≥ 1024 px, T21 "Web"); `narrow` = "Mục lục" button + bottom sheet. */
  layout: LessonLayout;
  /** Open with this step at the top (AC-14.14); the top of the page otherwise. */
  initialStepId?: string | null;
  marksOf: (stepId: string) => Record<string, CardMark>;
  onOpenDeck: (stepId: string, deckId: string) => void;
  onRetry?: (stepId: string) => void;
  /** End of a step's section: the "Luyện tập" buttons (AC-10.3). */
  renderStepEnd?: (step: LessonPageStep) => ReactNode;
  /** Before the title (S03: the back link). */
  head?: ReactNode;
  /** After the last step: "Về trang bài" (AC-14.7). */
  footer?: ReactNode;
  /** The highlighted step changed (S03 keeps the address bar on it). */
  onCurrentChange?: (stepId: string) => void;
  /** The device / browser back button closes the "Mục lục" sheet (AC-14.11). */
  sheetHistory?: boolean;
  /** Render the sheet inside this element (T21 phone frame, AC-7.6). */
  sheetContainer?: HTMLElement | null;
  screen?: string;
}

/** History entry pushed while the "Mục lục" sheet is open, so that "back" closes it (AC-14.11). */
const SHEET_STATE = 'lpToc';

interface StepBlocksProps {
  stepId: string;
  blocks: Block[];
  marks: Record<string, CardMark>;
  onOpenDeck: (stepId: string, deckId: string) => void;
  onRetry: ((stepId: string) => void) | undefined;
}

/** The blocks of one step. Memoised: the highlighted step changing while scrolling must not re-render 300 blocks (NFR-1). */
const StepBlocks = memo(function StepBlocks({
  stepId,
  blocks,
  marks,
  onOpenDeck,
  onRetry,
}: StepBlocksProps) {
  return (
    <StepBlocksView
      blocks={blocks}
      marks={marks}
      {...(onRetry ? { onRetry: () => onRetry(stepId) } : {})}
      onOpenDeck={(deckId) => onOpenDeck(stepId, deckId)}
    />
  );
});

/**
 * The lesson page (004 REQ-14, 2026-10-31): the Bài's steps one after another, each with "Bước {x}/{y}", its name, goal and
 * blocks, and a table of contents — sidebar on wide layouts, "Mục lục" button + bottom sheet otherwise. Used by S03 and by
 * the GV previews (T21, AC-7.6): one presentation for both.
 */
export function LessonPage({
  title,
  titleTag = 'h1',
  steps,
  layout,
  initialStepId = null,
  marksOf,
  onOpenDeck,
  onRetry,
  renderStepEnd,
  head,
  footer,
  onCurrentChange,
  sheetHistory = false,
  sheetContainer,
  screen,
}: LessonPageProps) {
  const ids = useMemo(() => steps.map((s) => s.id), [steps]);
  const { pageRef, current, choose } = useLessonScroll(ids, initialStepId, layout, onCurrentChange);
  const [sheet, setSheet] = useState(false);
  const pendingChoice = useRef<string | null>(null);
  const Title = titleTag;
  // Stable callbacks (the latest props through a ref) so that memoised step blocks are not re-rendered by the parent.
  const latest = useRef({ onOpenDeck, onRetry });
  useLayoutEffect(() => {
    latest.current = { onOpenDeck, onRetry };
  });
  const openDeck = useCallback(
    (stepId: string, deckId: string) => latest.current.onOpenDeck(stepId, deckId),
    [],
  );
  const retry = useCallback((stepId: string) => latest.current.onRetry?.(stepId), []);

  // AC-14.11: back closes the sheet and keeps the page where it was.
  useEffect(() => {
    if (!sheet || !sheetHistory) return;
    const onPop = () => {
      setSheet(false);
      const id = pendingChoice.current;
      pendingChoice.current = null;
      if (id) requestAnimationFrame(() => choose(id));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [sheet, sheetHistory, choose]);

  const openSheet = () => {
    if (sheetHistory) {
      const state: unknown = window.history.state;
      window.history.pushState({ ...(state as object | null), [SHEET_STATE]: true }, '');
    }
    setSheet(true);
  };
  const closeSheet = useCallback(
    (choice: string | null) => {
      const state = window.history.state as Record<string, unknown> | null;
      if (sheetHistory && state?.[SHEET_STATE]) {
        // The popstate handler closes the sheet, then scrolls (the router sees the same address).
        pendingChoice.current = choice;
        window.history.back();
        return;
      }
      setSheet(false);
      if (choice) requestAnimationFrame(() => choose(choice));
    },
    [sheetHistory, choose],
  );

  const items = steps.map((s) => ({
    id: s.id,
    label: s.title,
    ...(s.draft ? { badge: 'Nháp' } : {}),
  }));
  const total = steps.length;

  return (
    <article
      ref={pageRef}
      className={`lp lp--${layout}`}
      data-screen={screen}
      aria-labelledby="lp-title"
    >
      <header className="lp__head">
        {head}
        <Title id="lp-title" className="lp__title">
          {title}
        </Title>
      </header>
      <div className="lp__body">
        {layout === 'wide' && (
          <aside className="lp__side">
            <TableOfContents items={items} current={current} onSelect={choose} />
          </aside>
        )}
        <div className="lp__content">
          {steps.map((step, k) => (
            <section
              key={step.id}
              className="lp__step"
              data-step={step.id}
              aria-labelledby={`lp-step-${step.id}`}
            >
              {step.draft && <p className="sv-draft-band">{SM.draftBanner}</p>}
              <h2
                id={`lp-step-${step.id}`}
                className="lp__step-title"
                tabIndex={-1}
                data-step-title
              >
                {step.title}
              </h2>
              <p className="small muted">
                Bước {k + 1}/{total}
              </p>
              {step.goal.trim() && <p className="small muted">Mục tiêu: {step.goal}</p>}
              <StepBlocks
                stepId={step.id}
                blocks={step.blocks}
                marks={marksOf(step.id)}
                onOpenDeck={openDeck}
                onRetry={onRetry ? retry : undefined}
              />
              {renderStepEnd?.(step)}
            </section>
          ))}
          {footer && <div className="lp__foot">{footer}</div>}
        </div>
      </div>
      {layout === 'narrow' && (
        <div className="lp__fab">
          <Button
            variant="outline"
            className="lp__toc-btn"
            aria-haspopup="dialog"
            aria-expanded={sheet}
            onClick={openSheet}
          >
            <Icon name="list" size={18} />
            Mục lục
          </Button>
        </div>
      )}
      <BottomSheet
        open={sheet && layout === 'narrow'}
        onClose={() => closeSheet(null)}
        title="Mục lục"
        container={sheetContainer ?? null}
        className="lp__sheet"
      >
        <TableOfContents
          items={items}
          current={current}
          onSelect={(id) => closeSheet(id)}
          showTitle={false}
        />
      </BottomSheet>
    </article>
  );
}

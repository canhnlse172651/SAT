import {
  CURRICULUM_MESSAGES as M,
  EXERCISE_LIMITS,
  type ExerciseSetContent,
  type Item,
  itemNotReadyReason,
  lockedBanner,
  setProblems,
  stepProblems,
} from '@sat/shared';
import {
  type ReactNode,
  isValidElement,
  memo,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Button, Icon, IconButton, StatusChip } from '../../components';
import { SetBody, type StepOption } from '../exercises/SetEditor';
import { setOf } from '../exercises/set-editing';
import { StepBody } from '../steps/StepBody';
import { problemText, stepOf } from '../steps/step-content';
import type { WorkingCopy } from './lesson-editor-store';

export interface ItemEditorProps {
  item: Item;
  /** The working copy (unsaved edits) or the saved item. */
  working: WorkingCopy;
  dirty: boolean;
  /** 1-based place in the section's order (archived items included) and the section size. */
  position: number;
  total: number;
  focusTitle: boolean;
  busy: boolean;
  onEdit: (copy: WorkingCopy) => void;
  onSave: () => void;
  onPublish: () => void;
  onArchive: () => void;
  onRestore: () => void;
  onMove: (direction: 'up' | 'down') => void;
  onAddAfter: () => void;
  onDelete: () => void;
  /** Steps (004): why save / publish are blocked right now (a file is uploading — AC-6.4). */
  blockedReason?: string | null;
  /** Steps (004): "Lưu nháp" stays enabled despite `blockedReason` (a file is processing — AC-6.5). */
  draftSaveAllowed?: boolean;
  /** Steps (004): conflict, failure, refusal or issue list of the last save (REQ-2, AC-7.2). */
  notice?: ReactNode;
  /** Steps (004): "Mở bộ bài tập" of a linked set (AC-10.1). */
  onOpenSet?: (setId: string) => void;
  /** Sets (005): the Bài's steps for "Bước học liên kết" (AC-1.3). */
  steps?: readonly StepOption[];
  /** Sets (005): a field to reveal and focus (first invalid field of a refused save — AC-12.14). */
  revealPath?: string | null;
  /** Sets (005): submissions in every class — any locks the structure (AC-18.1, AC-18.2). */
  submissions?: number;
  /** Sets (005): "Nhân bản" (AC-18.5). */
  onDuplicate?: () => void;
  /**
   * 002 REQ-20: shown in the item dialog — save, "Xuất bản" and "Xóa" only (ordering, archive, restore, duplicate stay on
   * the list), and the name field takes the focus when the dialog opens.
   */
  inDialog?: boolean;
}

const SAVE_BEFORE_DUPLICATE = 'Hãy lưu hoặc bỏ thay đổi trước khi nhân bản';

/** One step / set in a T07 tab: the 002 action bar (save, publish, order, archive, add after, delete) + interim fields. */
function ItemEditorView(props: ItemEditorProps) {
  const { item, working, dirty, position, total, focusTitle, busy } = props;
  const inDialog = props.inDialog ?? false;
  const title = useRef<HTMLInputElement>(null);
  const isStep = item.section === 'lesson';
  const noun = isStep ? 'Bước học' : 'Bộ bài tập';
  const incomplete = itemNotReadyReason(item.section, working.title, working.content);
  const hintId = useId();
  // Parsed once per content change, so the set / step body below can skip renders while other items are edited.
  const content = useMemo(
    () => (isStep ? stepOf(working.content) : null),
    [isStep, working.content],
  );
  // An edited copy was built by the set editor from parsed content, so it is used as it is: parsing it again would give
  // every question a new object and re-render all of them on each key (BUG-02).
  const exercise = useMemo(
    () =>
      isStep ? null : dirty ? (working.content as ExerciseSetContent) : setOf(working.content),
    [isStep, dirty, working.content],
  );
  const problems = content ? stepProblems(working.title, content) : [];
  // Sets (005 AC-2.6): rule messages show once the GV left the field.
  const [left, setLeft] = useState<ReadonlySet<string>>(() => new Set());
  const touch = (path: string) => setLeft((t) => (t.has(path) ? t : new Set([...t, path])));
  const revealPath = props.revealPath ?? null;
  const touched = useMemo(
    () => (revealPath && !left.has(revealPath) ? new Set([...left, revealPath]) : left),
    [left, revealPath],
  );
  const titleError = exercise
    ? touched.has('title')
      ? setProblems(working.title, exercise).find((p) => p.path === 'title')?.message
      : undefined
    : problemText(problems.find((p) => p.path === 'title'));
  const blocked = props.blockedReason ?? null;
  const submissions = props.submissions ?? 0;
  const saveDisabled = busy || !!blocked;

  useEffect(() => {
    if (focusTitle) {
      title.current?.scrollIntoView({ block: 'center' });
      title.current?.focus();
    }
  }, [focusTitle]);

  return (
    <section
      className={item.status === 'archived' ? 'cur-item cur-item--archived' : 'cur-item'}
      aria-label={`${noun} ${position}`}
      data-item={item.id}
    >
      <div className="cur-item__bar">
        <span className="cur-item__ord">{position}</span>
        <StatusChip status={item.status} />
        {incomplete && <span className="chip chip--pending">Chưa hoàn chỉnh</span>}
        {item.ai && <span className="chip cur-ai-tag">AI tạo</span>}
        {dirty && <span className="chip chip--danger">Chưa lưu</span>}
        <span className="grow" />
        {item.status === 'draft' && (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={props.onSave}
              disabled={busy || (!!blocked && !props.draftSaveAllowed)}
              aria-describedby={blocked ? hintId : undefined}
            >
              Lưu nháp
            </Button>
            <Button
              size="sm"
              onClick={props.onPublish}
              disabled={saveDisabled}
              aria-describedby={blocked ? hintId : undefined}
            >
              <Icon name="check" size={15} />
              Xuất bản
            </Button>
          </>
        )}
        {item.status !== 'draft' && (
          <Button
            size="sm"
            variant={item.status === 'published' ? 'primary' : 'outline'}
            onClick={props.onSave}
            disabled={saveDisabled}
            aria-describedby={blocked ? hintId : undefined}
          >
            Lưu thay đổi
          </Button>
        )}
        {blocked && (
          <span id={hintId} className="field__hint">
            {blocked}
          </span>
        )}
      </div>
      <div className="cur-item__bar">
        {!inDialog && (
          <>
            <IconButton
              size="sm"
              aria-label={isStep ? 'Lên trên' : 'Lên'}
              icon={<Icon name="up" size={16} />}
              disabled={position === 1 || busy}
              onClick={() => props.onMove('up')}
            />
            <IconButton
              size="sm"
              aria-label={isStep ? 'Xuống dưới' : 'Xuống'}
              icon={<Icon name="down" size={16} />}
              disabled={position === total || busy}
              onClick={() => props.onMove('down')}
            />
            {item.status === 'published' && (
              <Button
                size="sm"
                variant="ghost"
                aria-disabled={dirty || undefined}
                title={dirty ? M.saveBeforeArchive : undefined}
                aria-describedby={dirty ? `${item.id}-arch-hint` : undefined}
                onClick={() => !dirty && props.onArchive()}
                disabled={busy}
              >
                <Icon name="archive" size={15} />
                Lưu trữ
              </Button>
            )}
            {item.status === 'archived' && (
              <Button size="sm" variant="ghost" onClick={props.onRestore} disabled={busy}>
                <Icon name="refresh" size={15} />
                Khôi phục
              </Button>
            )}
            {!isStep && props.onDuplicate && (
              <Button
                size="sm"
                variant="ghost"
                aria-disabled={dirty || undefined}
                title={dirty ? SAVE_BEFORE_DUPLICATE : undefined}
                aria-describedby={dirty ? `${item.id}-dup-hint` : undefined}
                onClick={() => !dirty && props.onDuplicate?.()}
                disabled={busy}
              >
                <Icon name="copy" size={15} />
                Nhân bản
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={props.onAddAfter} disabled={busy}>
              <Icon name="plus" size={15} />
              Thêm sau
            </Button>
          </>
        )}
        <Button
          size="sm"
          variant="ghost"
          className="cur-danger"
          onClick={props.onDelete}
          disabled={busy}
        >
          <Icon name="trash" size={15} />
          Xóa
        </Button>
        {!inDialog && dirty && item.status === 'published' && (
          <span id={`${item.id}-arch-hint`} className="field__hint">
            {M.saveBeforeArchive}
          </span>
        )}
        {!inDialog && dirty && !isStep && props.onDuplicate && (
          <span id={`${item.id}-dup-hint`} className="field__hint">
            {SAVE_BEFORE_DUPLICATE}
          </span>
        )}
      </div>
      {props.notice}
      {!isStep && submissions > 0 && (
        <p className="st-notice" role="note">
          {lockedBanner(submissions)}
        </p>
      )}
      <div className="field">
        <label className="field__label" htmlFor={`${item.id}-title`}>
          {isStep ? 'Tên bước học' : 'Tiêu đề'}
        </label>
        <input
          ref={title}
          id={`${item.id}-title`}
          className="input cur-item__title"
          value={working.title}
          maxLength={200}
          placeholder={
            isStep
              ? 'Tên bước học (bắt buộc, tối đa 100 ký tự)'
              : `Tiêu đề bộ bài tập (bắt buộc, tối đa ${EXERCISE_LIMITS.titleMax} ký tự)`
          }
          data-path="title"
          data-autofocus={inDialog || undefined}
          onBlur={() => !isStep && touch('title')}
          aria-invalid={titleError ? true : undefined}
          aria-describedby={titleError ? `${item.id}-title-err` : undefined}
          onChange={(e) => props.onEdit({ ...working, title: e.target.value })}
        />
        {titleError && (
          <p id={`${item.id}-title-err`} className="field__error">
            {titleError}
          </p>
        )}
      </div>
      {content ? (
        <StepBody
          item={item}
          title={working.title}
          content={content}
          problems={problems}
          onChange={(c) => props.onEdit({ ...working, content: c })}
          onOpenSet={(setId) => props.onOpenSet?.(setId)}
        />
      ) : (
        exercise && (
          <SetBody
            itemId={item.id}
            title={working.title}
            content={exercise}
            steps={props.steps ?? []}
            touched={touched}
            onTouch={touch}
            onChange={(c) => props.onEdit({ ...working, content: c })}
            locked={submissions > 0}
          />
        )
      )}
    </section>
  );
}

/** Same value, or the same element type with the same non-function props (children compared one level deep). */
function sameNode(a: ReactNode, b: ReactNode): boolean {
  if (a === b || (a == null && b == null)) return true;
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((x, i) => sameNode(x as ReactNode, b[i] as ReactNode));
  if (!isValidElement(a) || !isValidElement(b) || a.type !== b.type || a.key !== b.key)
    return false;
  const pa = a.props as Record<string, unknown>;
  const pb = b.props as Record<string, unknown>;
  const keys = Object.keys(pa);
  if (keys.length !== Object.keys(pb).length) return false;
  return keys.every((k) =>
    typeof pa[k] === 'function' && typeof pb[k] === 'function'
      ? true
      : k === 'children'
        ? sameNode(pa[k] as ReactNode, pb[k] as ReactNode)
        : pa[k] === pb[k],
  );
}

const sameSteps = (a?: readonly StepOption[], b?: readonly StepOption[]) =>
  a === b ||
  (!!a &&
    !!b &&
    a.length === b.length &&
    a.every((s, i) => s.id === b[i]?.id && s.title === b[i]?.title && s.status === b[i]?.status));

/**
 * BUG-02 (NFR-12 of 005): typing in one item re-renders only that item, not every step and set of the Bài. Handlers are
 * not compared: the page rebuilds them each render from the same data compared here (item, working copy, busy, notice),
 * so an item whose data did not change keeps handlers that act on unchanged data.
 */
function sameEditorProps(a: ItemEditorProps, b: ItemEditorProps): boolean {
  return (
    a.item === b.item &&
    a.working.title === b.working.title &&
    a.working.content === b.working.content &&
    a.dirty === b.dirty &&
    a.position === b.position &&
    a.total === b.total &&
    a.focusTitle === b.focusTitle &&
    a.busy === b.busy &&
    a.inDialog === b.inDialog &&
    a.blockedReason === b.blockedReason &&
    a.draftSaveAllowed === b.draftSaveAllowed &&
    a.revealPath === b.revealPath &&
    a.submissions === b.submissions &&
    !!a.onDuplicate === !!b.onDuplicate &&
    sameSteps(a.steps, b.steps) &&
    sameNode(a.notice, b.notice)
  );
}

export const ItemEditor = memo(ItemEditorView, sameEditorProps);

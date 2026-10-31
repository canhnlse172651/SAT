import {
  CURRICULUM_MESSAGES as M,
  ITEM_NOUNS,
  type Item,
  SECTION_TITLES,
  type Section,
  formatVnTime,
  itemAddedMessage,
  itemMovedMessage,
  leaveQuestion,
  EXERCISE_ERROR_CODES,
  REGRADE_IMPACT,
  regradeProgress,
  regradeQuestion,
  STEP_ERROR_CODES,
  STEP_MESSAGES as SM,
  deckMarksWarning,
  firstInvalidMessage,
  firstInvalidSetProblem,
  formatVnTime as hhmm,
  setIssues,
  setProblems,
  publishedNotice,
  sectionReplacedAt,
  stepIssues,
  stepVisibleWarning,
} from '@sat/shared';
import { ApiError } from '../../lib/api-client';
import { stepOf } from '../steps/step-content';
import { uploadPhase, useStepEditorStore } from '../steps/step-editor-store';
import { type StepNotice, StepNoticeView } from '../steps/StepNotices';
import { StorageMeter } from '../steps/StorageMeter';
import { focusField, scrollToQuestion, setOf } from '../exercises/set-editing';
import { SECTION_CHANGED_ELSEWHERE, type SetNotice, SetNoticeView } from '../exercises/SetNotices';
import { useExerciseStore } from '../exercises/exercise-store';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { useBlocker, useNavigate, useParams } from 'react-router';
import {
  Button,
  ConfirmDialog,
  Dialog,
  ErrorState,
  Icon,
  Skeleton,
  StatusChip,
  Switch,
  Tabs,
} from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { useToastStore } from '../toast/toast-store';
import { Crumbs } from './Crumbs';
import { useCurriculumStore } from './curriculum-store';
import { DraftsTab } from './DraftsTab';
import { hasCode, isConflict, isNotFound, messageOf } from './errors';
import { ItemEditor } from './ItemEditor';
import { unsavedIds, useLessonEditorStore, workingItem } from './lesson-editor-store';
import { curriculaPath, curriculumPath, editorPath, lessonPath } from './paths';
import { PublishLessonDialog } from './PublishLessonDialog';
import './curriculum.css';

const nowHm = () => formatVnTime(new Date());

type Tab = Section | 'draft';

/** REQ-20: the item open in the item dialog — just added, or "Sửa" from the Nháp tab — and what gets the focus back. */
interface ItemDialogState {
  id: string;
  mode: 'new' | 'edit';
  opener: HTMLElement | null;
}

const DIALOG_NOUNS = {
  lesson: { noun: 'bước học', position: 'Bước' },
  exercise: { noun: 'bộ bài tập', position: 'Bộ' },
} as const;

/** AC-20.1, AC-20.2: "Bước học mới · Bước {n}" / "Sửa bộ bài tập · Bộ {n}". */
const dialogTitle = (section: Section, mode: ItemDialogState['mode'], n: number) => {
  const { noun, position } = DIALOG_NOUNS[section];
  const head =
    mode === 'new' ? `${noun.charAt(0).toUpperCase()}${noun.slice(1)} mới` : `Sửa ${noun}`;
  return `${head} · ${position} ${n}`;
};

/**
 * T07 "Soạn bài thủ công" (T09 = its Bài tập tab): header, tabs Bài học | Bài tập | Nháp, the item dialog, immediate
 * 002 actions, unsaved edits kept across tabs and guarded when leaving (REQ-6, REQ-7, REQ-9, REQ-12, REQ-18, REQ-20,
 * REQ-21). Edit-only, web layout.
 */
export function ManualEditorPage({ initialTab }: { initialTab: Section }) {
  const { curriculumId = '', lessonId = '' } = useParams();
  const navigate = useNavigate();
  const push = useToastStore((s) => s.push);
  const status = useLessonEditorStore((s) => s.status);
  const lesson = useLessonEditorStore((s) => s.lesson);
  const drafts = useLessonEditorStore((s) => s.drafts);
  const showArchived = useLessonEditorStore((s) => s.showArchived);
  const load = useLessonEditorStore((s) => s.load);
  const edit = useLessonEditorStore((s) => s.edit);
  const discardAll = useLessonEditorStore((s) => s.discardAll);
  const setShowArchived = useLessonEditorStore((s) => s.setShowArchived);
  const addItem = useLessonEditorStore((s) => s.addItem);
  const move = useLessonEditorStore((s) => s.move);
  const save = useLessonEditorStore((s) => s.save);
  const publish = useLessonEditorStore((s) => s.publish);
  const setArchived = useLessonEditorStore((s) => s.setArchived);
  const remove = useLessonEditorStore((s) => s.remove);
  const publishLesson = useCurriculumStore((s) => s.publishLesson);
  const overwrite = useLessonEditorStore((s) => s.overwrite);
  const reloadItem = useLessonEditorStore((s) => s.reloadItem);
  const discardSection = useLessonEditorStore((s) => s.discardSection);
  const loadInfo = useStepEditorStore((s) => s.loadInfo);
  const duplicate = useLessonEditorStore((s) => s.duplicate);
  const lockCounts = useExerciseStore((s) => s.lockCounts);
  const loadLockCounts = useExerciseStore((s) => s.loadLockCounts);
  const info = useStepEditorStore((s) => s.info);
  const uploads = useStepEditorStore((s) => s.uploads);
  const cancelAll = useStepEditorStore((s) => s.cancelAll);
  const [notices, setNotices] = useState<Record<string, StepNotice>>({});
  const [setNotices_, setSetNotices] = useState<Record<string, SetNotice>>({});
  const [savedAtOf, setSavedAtOf] = useState<Record<string, string>>({});
  /** 005 AC-12.14: the first invalid field of a refused set save, revealed and focused. */
  const [reveal, setReveal] = useState<{ id: string; path: string } | null>(null);
  /** AC-6.4 / AC-6.5: a step's files still uploading (or processing) block its save / publish. */
  const blockedReason = (item: Item): string | null => {
    // Steps (004 AC-6.4) and set images (005 AC-3.3): nothing is saved while a file of the item is on its way.
    const phase = uploadPhase(uploads, item.id);
    return phase === 'uploading' ? SM.uploading : phase === 'processing' ? SM.processing : null;
  };

  const [tab, setTab] = useState<Tab>(initialTab);
  const [dialog, setDialog] = useState<ItemDialogState | null>(null);
  const [missingId, setMissingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Item | null>(null);
  // 005 AC-19.2 … AC-19.6: the save waiting for "Chấm lại và lưu", then the one running with it.
  const [regradeAsk, setRegradeAsk] = useState<{ item: Item; count: number } | null>(null);
  const [regrading, setRegrading] = useState<{ id: string; count: number } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  useDocumentTitle('Soạn bài thủ công');

  const refresh = useCallback(() => {
    load(lessonId).catch((err: unknown) => {
      if (isNotFound(err)) setMissingId(lessonId);
    });
    void loadInfo(lessonId);
    void loadLockCounts(lessonId);
  }, [load, loadInfo, loadLockCounts, lessonId]);

  useEffect(() => {
    refresh();
  }, [refresh]);
  const missing = missingId === lessonId;

  const unsaved = lesson?.id === lessonId ? unsavedIds({ drafts, lesson }) : [];
  const uploading = Object.values(uploads).some((u) => u.phase !== 'failed');

  // AC-7.13: leaving T07 with unsaved items asks first; switching tabs is not leaving.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      (unsaved.length > 0 || uploading) && currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!unsaved.length && !uploading) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [unsaved.length, uploading]);
  // Uploads belong to this screen: leaving it (or opening another Bài) cancels them (AC-2.2).
  useEffect(() => () => cancelAll(), [cancelAll, lessonId]);
  // AC-7.12: the address follows the Bài học / Bài tập tab (T07 / T09), so a reload reopens the same tab. Replaced in
  // place — switching tabs is not leaving T07 (no navigation, no remount, nothing saved or dropped).
  useEffect(() => {
    if (tab === 'draft') return;
    const path = editorPath(curriculumId, lessonId, tab);
    if (window.location.pathname !== path)
      window.history.replaceState(window.history.state, '', `${path}${window.location.search}`);
  }, [tab, curriculumId, lessonId]);

  if (missing || (lesson && lesson.id === lessonId && lesson.curriculumId !== curriculumId)) {
    return <NotFoundPage />;
  }
  if (status === 'error' && !lesson) return <ErrorState title="Không tải được bài." />;
  if (!lesson || lesson.id !== lessonId) return <Skeleton height={320} />;

  const setNotice = (itemId: string, notice: StepNotice | null) =>
    setNotices((n) => {
      const next = { ...n };
      if (notice) next[itemId] = notice;
      else delete next[itemId];
      return next;
    });

  const setSetNotice = (itemId: string, notice: SetNotice | null) =>
    setSetNotices((n) => {
      const next = { ...n };
      if (notice) next[itemId] = notice;
      else delete next[itemId];
      return next;
    });

  /** AC-19.5: the Bài học section was replaced by approved AI steps since this screen loaded it. */
  const replaced = (err: unknown): boolean => {
    if (!(err instanceof ApiError) || err.code !== STEP_ERROR_CODES.SECTION_REPLACED) return false;
    const at = (err.details as { at?: string } | undefined)?.at;
    push(sectionReplacedAt(at ? hhmm(new Date(at)) : nowHm()), 'warn');
    discardSection('lesson');
    setNotices({});
    refresh();
    return true;
  };

  /** Runs an immediate action; a conflict reloads the latest data and keeps unsaved edits (AC-17.4). */
  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      if (replaced(err)) return;
      if (isConflict(err)) {
        push(M.changedElsewhere, 'warn');
        refresh();
      } else if (isNotFound(err)) {
        push(M.changedElsewhere, 'warn');
        refresh();
      } else {
        push(
          messageOf(err),
          hasCode(err, 'ITEM_LIMIT') || hasCode(err, 'NOT_READY') ? 'warn' : 'error',
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const sectionItems = (s: Section) => lesson.items.filter((i) => i.section === s);
  /** 005 AC-1.3: the Bài's steps for "Bước học liên kết". */
  const steps = sectionItems('lesson').map((i) => ({ id: i.id, title: i.title, status: i.status }));
  const drafts_ = lesson.items.filter((i) => i.status === 'draft').length;
  const publishLabel =
    lesson.status === 'draft' ? 'Xuất bản bài…' : drafts_ ? `Xuất bản… (${drafts_} Nháp)` : null;

  /** AC-7.6, AC-20.1: the new item opens in the item dialog; a refused add (AC-7.9) opens nothing. */
  const onAdd = (section: Section, afterItemId?: string) => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return run(async () => {
      const id = await addItem(section, afterItemId);
      setSavedAt(nowHm());
      push(itemAddedMessage(section), 'success');
      setDialog({ id, mode: 'new', opener });
    });
  };

  /** AC-20.5: back to the control that opened the dialog, or to the selected tab when it is gone. */
  const closeDialog = () => {
    const opener = dialog?.opener ?? null;
    setDialog(null);
    window.setTimeout(() => {
      const target =
        opener?.isConnected && !opener.hasAttribute('disabled')
          ? opener
          : document.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      target?.focus();
    }, 0);
  };

  /** 005 AC-18.5: the draft copy lands right after the original and takes the focus. */
  const onDuplicate = (item: Item) =>
    run(async () => {
      const id = await duplicate(item.id);
      setSavedAt(nowHm());
      push('Đã nhân bản bộ bài tập — bản sao ở trạng thái Nháp.', 'success');
      setFocusId(id);
    });

  const onMove = (item: Item, direction: 'up' | 'down') =>
    run(async () => {
      try {
        const { position, total } = await move(item.id, direction);
        const text = itemMovedMessage(position, total);
        setSavedAt(nowHm());
        push(text, 'success');
        setAnnouncement(text);
      } catch (err) {
        // 005 AC-1.11: the sets' order changed in another window — nothing moves.
        if (isConflict(err) && item.section === 'exercise') {
          push(SECTION_CHANGED_ELSEWHERE, 'warn');
          refresh();
          return;
        }
        if (isConflict(err)) throw err;
        push(M.orderFailed, 'error');
      }
    });

  /**
   * REQ-2 / REQ-7 for a step: invalid values and (published / archived, or publishing) readiness are checked first; a
   * conflict, a failure, a refusal or the issue list stays on the step.
   */
  const saveStep = (item: Item, mode: 'save' | 'publish', version?: number) => {
    const w = workingItem(item, drafts);
    const content = stepOf(w.content);
    const invalid = firstInvalidMessage(w.title, content);
    if (invalid) {
      setNotice(item.id, { kind: 'blocked', message: invalid });
      return;
    }
    if (mode === 'publish' || item.status !== 'draft') {
      const issues = stepIssues(w.title, content);
      if (issues.length) {
        setNotice(item.id, { kind: 'issues', issues });
        return;
      }
    }
    if (busy) return;
    setBusy(true);
    const task =
      version !== undefined
        ? overwrite(item.id, version)
        : mode === 'publish'
          ? publish(item.id)
          : save(item.id);
    task
      .then(() => {
        setNotice(item.id, null);
        const at = nowHm();
        setSavedAt(at);
        push(mode === 'publish' ? `Đã xuất bản · Đã lưu lúc ${at}` : `Đã lưu lúc ${at}`, 'success');
        void loadInfo(lessonId);
      })
      .catch((err: unknown) => {
        if (replaced(err)) return;
        const details = err instanceof ApiError ? (err.details as Record<string, unknown>) : null;
        const current = details?.['currentVersion'];
        if (isConflict(err) && typeof current === 'number') {
          setNotice(item.id, {
            kind: 'conflict',
            at: hhmm(new Date(String(details?.['updatedAt'] ?? new Date().toISOString()))),
            currentVersion: current,
          });
        } else if (isNotFound(err) || isConflict(err)) {
          push(M.changedElsewhere, 'warn');
          refresh();
        } else if (err instanceof ApiError && err.code === STEP_ERROR_CODES.INVALID_CONTENT) {
          setNotice(item.id, {
            kind: 'blocked',
            message: err.message.replace(/^Chưa lưu được: /, ''),
          });
        } else if (err instanceof ApiError && err.code === 'NOT_READY' && details?.['issues']) {
          setNotice(item.id, {
            kind: 'issues',
            issues: details['issues'] as { block: number | null; text: string }[],
          });
        } else if (err instanceof ApiError && err.status > 0 && err.status < 500) {
          push(messageOf(err), 'warn');
        } else {
          setNotice(item.id, { kind: 'failed', retry: mode });
        }
      })
      .finally(() => setBusy(false));
  };

  /**
   * 005 REQ-12 for a set: an invalid field refuses every save (AC-12.14); publishing and saving a published / archived
   * set need a valid set (AC-12.5, AC-12.7); a conflict, refusal or failure stays on the set's block (AC-1.7).
   */
  const saveSet = (item: Item, mode: 'save' | 'publish', confirmed?: number) => {
    const w = workingItem(item, drafts);
    const content = setOf(w.content);
    const invalid = firstInvalidSetProblem(w.title, content);
    if (invalid) {
      setSetNotice(item.id, { kind: 'blocked', message: invalid.message });
      setReveal({ id: item.id, path: invalid.path });
      window.setTimeout(() => focusField(item.id, invalid.path), 0);
      return;
    }
    if (mode === 'publish' || item.status !== 'draft') {
      const issues = setIssues(w.title, content);
      if (issues.length) {
        setSetNotice(item.id, { kind: 'issues', issues, publishing: mode === 'publish' });
        const first = setProblems(w.title, content).find((p) => p.question !== null);
        if (first?.question)
          window.setTimeout(() => scrollToQuestion(item.id, first.question ?? ''), 0);
        return;
      }
    }
    if (busy) return;
    setBusy(true);
    if (confirmed) setRegrading({ id: item.id, count: confirmed });
    (mode === 'publish' ? publish(item.id) : save(item.id, { confirmRegrade: !!confirmed }))
      .then(() => {
        setSetNotice(item.id, null);
        const at = nowHm();
        setSavedAt(at);
        setSavedAtOf((m) => ({ ...m, [item.id]: at }));
        push(mode === 'publish' ? `Đã xuất bản · Đã lưu lúc ${at}` : `Đã lưu lúc ${at}`, 'success');
        // 004 AC-10.1: the "Bài tập luyện tập" list of each step follows the set's linked step.
        void loadInfo(lessonId);
      })
      .catch((err: unknown) => {
        if (isConflict(err) || isNotFound(err)) {
          setSetNotice(item.id, { kind: 'conflict' });
        } else if (err instanceof ApiError && err.code === EXERCISE_ERROR_CODES.REGRADE_REQUIRED) {
          // AC-19.2: nothing is saved yet — the GV decides; "Hủy" keeps the edits on screen (AC-19.3).
          const count = (err.details as { count?: number } | undefined)?.count ?? 0;
          setRegradeAsk({ item, count });
        } else if (err instanceof ApiError && err.code === EXERCISE_ERROR_CODES.SET_LOCKED) {
          // AC-18.1: a submission arrived since the counts were loaded — the banner and the lock show now.
          void loadLockCounts(lessonId);
          setSetNotice(item.id, {
            kind: 'blocked',
            message: messageOf(err).replace(/^Chưa lưu được: /, ''),
          });
        } else if (err instanceof ApiError && err.code === STEP_ERROR_CODES.INVALID_CONTENT) {
          setSetNotice(item.id, {
            kind: 'blocked',
            message: err.message.replace(/^Chưa lưu được: /, ''),
          });
        } else if (err instanceof ApiError && err.code === 'NOT_READY') {
          setSetNotice(item.id, {
            kind: 'issues',
            issues: [err.message.replace(/^Không thể xuất bản — Chưa hoàn chỉnh: /, '')],
            publishing: mode === 'publish',
          });
        } else if (err instanceof ApiError && err.status > 0 && err.status < 500) {
          push(messageOf(err), 'warn');
        } else {
          setSetNotice(item.id, { kind: 'failed', retry: mode });
        }
      })
      .finally(() => {
        setBusy(false);
        setRegrading(null);
      });
  };

  const onSave = (item: Item) => {
    if (item.section === 'lesson') saveStep(item, 'save');
    else saveSet(item, 'save');
  };

  const onPublish = (item: Item) => {
    if (item.section === 'lesson') saveStep(item, 'publish');
    else saveSet(item, 'publish');
  };

  const onDelete = (item: Item) => {
    if (item.hasLearningData) {
      push(M.setHasData, 'warn');
      return;
    }
    setDeleting(item);
  };

  const confirmDelete = () => {
    const item = deleting;
    setDeleting(null);
    if (!item) return;
    void run(async () => {
      await remove(item.id);
      setSavedAt(nowHm());
      push(M.deleted, 'success');
      setNotice(item.id, null);
      // AC-20.6: deleting the item of the dialog closes it.
      if (dialog?.id === item.id) closeDialog();
      void loadInfo(lessonId);
    });
  };

  /** AC-8.1: the warnings of the delete confirmation of a step. */
  const deleteWarnings = (item: Item) => {
    if (item.section !== 'lesson') return [];
    const lines: string[] = [];
    const audience = info?.audience ?? 0;
    if (item.status === 'published' && lesson.status === 'published' && audience >= 1)
      lines.push(stepVisibleWarning(audience));
    const decks = stepOf(item.content).blocks.filter((b) => b.type === 'deck').length;
    if (decks >= 1) lines.push(deckMarksWarning(decks));
    return lines;
  };

  /** "Mở bộ bài tập" (AC-10.1): the Bài tập tab at that set, nothing saved or dropped. */
  const openSet = (setId: string) => {
    setTab('exercise');
    // 005 AC-1.8: an archived set is shown with "Hiện mục lưu trữ". Read from the store: a step editor that skipped
    // renders (BUG-02) may hold this handler from an earlier render.
    const latest = useLessonEditorStore.getState().lesson;
    if (latest?.items.find((i) => i.id === setId)?.status === 'archived')
      setShowArchived('exercise', true);
    window.setTimeout(() => {
      document
        .querySelector(`[data-item="${setId}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const back = () => navigate(lessonPath(curriculumId, lessonId), { state: { fromEditor: true } });

  /** The item's last save outcome (004 / 005 notices), shown on its editor and on its Nháp row (AC-21.3). */
  const noticeFor = (item: Item) => {
    const all = sectionItems(item.section);
    return item.section === 'exercise' ? (
      regrading?.id === item.id ? (
        <p className="st-notice" role="status">
          {regradeProgress(0, regrading.count)}
        </p>
      ) : setNotices_[item.id] ? (
        <SetNoticeView
          notice={setNotices_[item.id] as SetNotice}
          onReload={() => void reloadItem(item.id).then(() => setSetNotice(item.id, null))}
          onRetry={() => {
            const n = setNotices_[item.id];
            saveSet(item, n?.kind === 'failed' ? n.retry : 'save');
          }}
        />
      ) : savedAtOf[item.id] && !drafts[item.id] ? (
        <p className="small muted" role="status">
          Đã lưu lúc {savedAtOf[item.id]}
        </p>
      ) : null
    ) : notices[item.id] ? (
      <StepNoticeView
        itemId={item.id}
        stepNo={all.indexOf(item) + 1}
        notice={notices[item.id] as StepNotice}
        onReload={() => void reloadItem(item.id).then(() => setNotice(item.id, null))}
        onOverwrite={() => {
          const n = notices[item.id];
          if (n?.kind === 'conflict') saveStep(item, 'save', n.currentVersion);
        }}
        onRetry={() => {
          const n = notices[item.id];
          saveStep(item, n?.kind === 'failed' ? n.retry : 'save');
        }}
      />
    ) : null;
  };

  /** One item's editor — in its tab's list, or in the item dialog (REQ-20). */
  const editorFor = (item: Item, inDialog: boolean) => {
    const all = sectionItems(item.section);
    const w = workingItem(item, drafts);
    return (
      <ItemEditor
        item={item}
        working={{ title: w.title, content: w.content }}
        dirty={!!drafts[item.id]}
        inDialog={inDialog}
        position={all.indexOf(item) + 1}
        total={all.length}
        focusTitle={!inDialog && focusId === item.id}
        busy={busy}
        onEdit={(copy) => edit(item.id, copy)}
        onSave={() => void onSave(item)}
        onPublish={() => onPublish(item)}
        onArchive={() =>
          void run(async () => {
            await setArchived(item.id, true);
            setSavedAt(nowHm());
            push(M.archivedItem, 'success');
          })
        }
        onRestore={() =>
          void run(async () => {
            await setArchived(item.id, false);
            setSavedAt(nowHm());
            push(M.restoredItem, 'success');
          })
        }
        onMove={(d) => void onMove(item, d)}
        onAddAfter={() => void onAdd(item.section, item.id)}
        onDuplicate={item.section === 'exercise' ? () => void onDuplicate(item) : undefined}
        submissions={lockCounts[item.id] ?? 0}
        onDelete={() => onDelete(item)}
        blockedReason={blockedReason(item)}
        draftSaveAllowed={
          item.section === 'lesson' && uploadPhase(uploads, item.id) === 'processing'
        }
        onOpenSet={openSet}
        steps={steps}
        revealPath={reveal?.id === item.id ? reveal.path : null}
        notice={noticeFor(item)}
      />
    );
  };

  /** One tab's panel; both stay mounted once visited (005 NFR-13), so everything here depends on `section` only. */
  const panel = (section: Section) => {
    const all = sectionItems(section);
    const visible = all.filter((i) => showArchived[section] || i.status !== 'archived');
    const archivedCount = all.filter((i) => i.status === 'archived').length;
    const counts = {
      published: all.filter((i) => i.status === 'published').length,
      draft: all.filter((i) => i.status === 'draft').length,
    };
    return (
      <div className="cur-editor">
        <div className="cur-rv-bar" role="toolbar" aria-label={`Phần ${SECTION_TITLES[section]}`}>
          <strong>{SECTION_TITLES[section]}</strong>
          <span className="small muted">
            {all.length} {ITEM_NOUNS[section]}
          </span>
          <span className="chip chip--done">{counts.published} Đã xuất bản</span>
          <span className="chip chip--pending">{counts.draft} Nháp</span>
          {archivedCount > 0 && (
            <>
              <span className="chip">{archivedCount} Lưu trữ</span>
              <Switch
                checked={showArchived[section]}
                onChange={(v) => setShowArchived(section, v)}
                label={`Hiện mục lưu trữ (${archivedCount})`}
              />
            </>
          )}
          <span className="grow" />
          {section === 'lesson' && <StorageMeter />}
          <span className="small muted" aria-live="polite">
            {unsaved.length
              ? `${unsaved.length} mục chưa lưu`
              : savedAt
                ? `Đã lưu lúc ${savedAt}`
                : ''}
          </span>
          <Button variant="outline" onClick={() => void onAdd(section)} disabled={busy}>
            <Icon name="plus" size={18} />
            {section === 'lesson' ? 'Thêm bước học' : 'Thêm bộ bài tập'}
          </Button>
          {publishLabel && (
            <Button onClick={() => setPublishing(true)}>
              <Icon name="check" size={18} />
              {publishLabel}
            </Button>
          )}
        </div>
        {section === 'lesson' && lesson.status === 'draft' && (
          <p className="st-banner st-banner--warn" role="note">
            {SM.draftLesson}
          </p>
        )}
        {section === 'lesson' &&
          lesson.status === 'published' &&
          counts.published > 0 &&
          (info?.audience ?? 0) > 0 && (
            <p className="st-banner" role="note">
              {publishedNotice(info?.audience ?? 0)}
            </p>
          )}
        <p className="field__hint cur-why">
          Sửa trực tiếp; mỗi bước / bộ có nút lưu riêng. Sắp xếp, thêm, xóa, lưu trữ, xuất bản có
          hiệu lực ngay. Đổi tab không mất thay đổi chưa lưu.
        </p>
        {visible.length === 0 && (section === 'lesson' || all.length === 0) ? (
          <p className="muted cur-editor__empty">
            {section === 'lesson'
              ? 'Chưa có bước học nào — bấm “Thêm bước học”.'
              : 'Chưa có bộ bài tập nào — bấm “Thêm bộ bài tập”.'}
          </p>
        ) : (
          visible.map((item) =>
            dialog?.id === item.id ? (
              // AC-20.1: the item keeps its place in the list while its editor is in the dialog.
              <div
                key={item.id}
                className="cur-item cur-item--collapsed"
                role="group"
                aria-label={`${section === 'lesson' ? 'Bước học' : 'Bộ bài tập'} ${all.indexOf(item) + 1} (đang soạn trong hộp thoại)`}
              >
                <div className="cur-item__bar">
                  <span className="cur-item__ord">{all.indexOf(item) + 1}</span>
                  <StatusChip status={item.status} />
                  <strong>{workingItem(item, drafts).title.trim() || 'Chưa có tên'}</strong>
                  <span className="small muted">Đang soạn trong hộp thoại</span>
                </div>
              </div>
            ) : (
              <Fragment key={item.id}>{editorFor(item, false)}</Fragment>
            ),
          )
        )}
      </div>
    );
  };

  /** The dialog's item; it closes by itself once the item is gone (deleted, replaced by AI content). */
  const dialogItem = dialog ? (lesson.items.find((i) => i.id === dialog.id) ?? null) : null;

  const tabLabel = (s: Section) => {
    const n = unsavedIds({ drafts, lesson }, s).length;
    return n ? `${SECTION_TITLES[s]} · ${n} chưa lưu` : SECTION_TITLES[s];
  };

  return (
    <section aria-labelledby="t07-title" data-screen={tab === 'exercise' ? 'T09' : 'T07'}>
      <Crumbs
        items={[
          { label: 'Giáo trình', to: curriculaPath },
          { label: lesson.curriculumName, to: curriculumPath(curriculumId) },
          { label: lesson.name, to: lessonPath(curriculumId, lessonId) },
          { label: 'Soạn bài thủ công' },
        ]}
      />
      <div className="page-head">
        <div className="page-head__text">
          <h1 id="t07-title" className="page-title">
            Soạn bài thủ công
          </h1>
          <div className="page-sub cur-sub">
            <strong>{lesson.name}</strong>
            <StatusChip status={lesson.status} />
            <span>{lesson.curriculumName}</span>
          </div>
        </div>
        <div className="page-head__actions">
          <Button variant="outline" onClick={back}>
            <Icon name="back" size={18} />
            Về Soạn bài
          </Button>
        </div>
      </div>
      <Tabs
        aria-label="Phần của bài"
        keepMounted
        value={tab}
        onChange={(id) => setTab(id as Tab)}
        items={[
          ...(['lesson', 'exercise'] as const).map((s) => ({
            id: s,
            label: tabLabel(s),
            count: sectionItems(s).length,
            content: panel(s),
          })),
          {
            // REQ-21 (AC-7.11): the Nháp items of both sections.
            id: 'draft',
            label: 'Nháp',
            count: lesson.items.filter((i) => i.status === 'draft').length,
            content: (
              <DraftsTab
                lesson={lesson}
                drafts={drafts}
                busy={busy}
                publishLabel={publishLabel}
                onPublishLesson={() => setPublishing(true)}
                onEdit={(item, opener) => setDialog({ id: item.id, mode: 'edit', opener })}
                onPublish={onPublish}
                onDelete={onDelete}
                noticeOf={noticeFor}
              />
            ),
          },
        ]}
      />
      {dialogItem && (
        // REQ-20: the item's editor centred on screen; closing keeps every edit (AC-20.5).
        <Dialog
          open
          onClose={closeDialog}
          title={dialogTitle(
            dialogItem.section,
            dialog?.mode ?? 'new',
            sectionItems(dialogItem.section).indexOf(dialogItem) + 1,
          )}
          size="xl"
          closeOnScrim={false}
          className="cur-item-dialog"
        >
          {editorFor(dialogItem, true)}
        </Dialog>
      )}
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      <ConfirmDialog
        open={!!deleting}
        title={`Xóa “${deleting?.title.trim() || 'mục chưa có tên'}”?`}
        message={
          <>
            <span>Thao tác có hiệu lực ngay và không hoàn tác được.</span>
            {deleting &&
              deleteWarnings(deleting).map((w) => (
                <span key={w} className="st-warn-line">
                  {w}
                </span>
              ))}
          </>
        }
        confirmLabel="Xóa"
        tone="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
      <ConfirmDialog
        open={!!regradeAsk}
        title={regradeQuestion(regradeAsk?.count ?? 0)}
        message={REGRADE_IMPACT}
        confirmLabel="Chấm lại và lưu"
        cancelLabel="Hủy"
        onConfirm={() => {
          const ask = regradeAsk;
          setRegradeAsk(null);
          if (ask) saveSet(ask.item, 'save', ask.count);
        }}
        onCancel={() => setRegradeAsk(null)}
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title={leaveQuestion(unsaved.length)}
        message={M.leaveBody}
        confirmLabel="Rời đi"
        cancelLabel="Ở lại"
        tone="danger"
        onConfirm={() => {
          discardAll();
          cancelAll();
          blocker.proceed?.();
        }}
        onCancel={() => blocker.reset?.()}
      />
      <PublishLessonDialog
        lesson={publishing ? lesson : null}
        open={publishing}
        onClose={() => setPublishing(false)}
        onConfirm={async (itemIds) => {
          try {
            await publishLesson(lesson.id, lesson.version, itemIds);
            push(M.lessonPublished, 'success');
          } catch (err) {
            push(isConflict(err) ? M.changedElsewhere : messageOf(err), 'warn');
          } finally {
            setPublishing(false);
            refresh();
          }
        }}
      />
    </section>
  );
}

export function LessonTabPage() {
  return <ManualEditorPage initialTab="lesson" />;
}

export function ExerciseTabPage() {
  return <ManualEditorPage initialTab="exercise" />;
}

import {
  type Answer,
  type Answers,
  CURRICULUM_MESSAGES as M,
  type Item,
  formatNumber,
  learnQuestion,
  setPoints,
  SECTION_TITLES,
  type Section,
  setContentSchema,
} from '@sat/shared';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  Button,
  ErrorState,
  Icon,
  SegmentedControl,
  Skeleton,
  StatusChip,
  Switch,
  Tabs,
} from '../../components';
import { useDocumentTitle } from '../../lib/use-document-title';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { Notice } from '../auth/Notice';
import { QuestionPages } from '../exercises/QuestionPages';
import { useStepEditorStore } from '../steps/step-editor-store';
import { LessonPreview } from '../steps/LessonPreview';
import { Crumbs } from './Crumbs';
import { useCurriculumStore } from './curriculum-store';
import { isNotFound } from './errors';
import { curriculaPath, curriculumPath } from './paths';
import { readPref, writePref } from './session-prefs';
import { SetList } from '../classes/SetList';
import '../classes/classes.css';
import './curriculum.css';

export type Viewport = 'web' | 'mobile';

/** "{n} câu" of a set row (as on S11). */
const questionCount = (item: Item) => {
  const content = setContentSchema.safeParse(item.content);
  return content.success ? content.data.questions.length : 0;
};
/** Shared with the "Xem trước" mode of T20 (010) — AC-16.8. */
export const VIEWPORT_PREF = 'preview.viewport';

/**
 * 005 AC-18.6: a set as S05 shows it while doing it — instructions, counts, pages of 5 questions with the palette and the
 * page control (opened on page 1). Answers can be tried (kept on this screen only); there is no "Nộp bài", no grading and
 * no result.
 */
function SetView({
  item,
  stepTitle,
  answers,
  onAnswer,
  index,
  onMove,
}: {
  item: Item;
  /** Title of the linked step, when it is a step of this Bài. */
  stepTitle: (stepId: string | null) => string | null;
  answers: Answers;
  onAnswer: (questionId: string, a: Answer) => void;
  /** The question last viewed in this set (its page is shown). */
  index: number;
  onMove: (index: number) => void;
}) {
  const content = setContentSchema.safeParse(item.content);
  const questions = useMemo(
    () => (content.success ? content.data.questions.map((q) => learnQuestion(q)) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the parsed content changes only with the item
    [item.content],
  );
  if (!content.success) return null;
  const { instructions, stepId } = content.data;
  const practice = stepTitle(stepId);
  return (
    <>
      {instructions.trim() && <p className="muted">{instructions}</p>}
      {practice && <p className="small muted">Luyện cho: {practice}</p>}
      <p className="small muted">
        {questions.length} câu · Tổng điểm{' '}
        {formatNumber(setPoints(content.data), 1).replace(/,0$/, '')}
      </p>
      <QuestionPages
        questions={questions}
        answers={answers}
        onAnswer={onAnswer}
        index={index}
        onMove={onMove}
      />
    </>
  );
}

/** T21 "Xem như học viên" — opened only from T06 (REQ-16). Nothing is recorded. */
export function PreviewPage() {
  const { curriculumId = '', lessonId = '' } = useParams();
  const navigate = useNavigate();
  const status = useCurriculumStore((s) => s.lessonStatus);
  const lesson = useCurriculumStore((s) => s.lesson);
  const loadLesson = useCurriculumStore((s) => s.loadLesson);
  const [missingId, setMissingId] = useState<string | null>(null);
  const [tab, setTab] = useState<Section>('lesson');
  // AC-16.2: off every time T21 opens.
  const [withDrafts, setWithDrafts] = useState(false);
  const [viewport, setViewport] = useState<Viewport>(() =>
    readPref<Viewport>(VIEWPORT_PREF, ['web', 'mobile'], 'web'),
  );
  /** The phone frame: the "Mục lục" sheet opens inside it (004 AC-7.6). */
  const [device, setDevice] = useState<HTMLDivElement | null>(null);
  /** Bài tập tab (AC-16.3, AC-16.9): page of the list of sets and the set opened from it. */
  const [listPage, setListPage] = useState(1);
  const [openSet, setOpenSet] = useState<string | null>(null);
  /** Question last viewed per set (005 AC-18.6): kept across "Web" / "Mobile" (AC-16.9). */
  const [setIndex, setSetIndex] = useState<Record<string, number>>({});
  // Tried answers live only on this screen (AC-16.5), by question id.
  const [answers, setAnswers] = useState<Answers>({});
  useDocumentTitle('Xem như học viên');

  const loadInfo = useStepEditorStore((s) => s.loadInfo);
  const refresh = useCallback(() => {
    loadLesson(lessonId).catch((err: unknown) => {
      if (isNotFound(err)) setMissingId(lessonId);
    });
    void loadInfo(lessonId);
  }, [loadLesson, loadInfo, lessonId]);
  useEffect(() => {
    refresh();
  }, [refresh]);
  const missing = missingId === lessonId;

  if (missing || (lesson && lesson.id === lessonId && lesson.curriculumId !== curriculumId)) {
    return <NotFoundPage />;
  }
  if (status === 'error' && !lesson) return <ErrorState title="Không tải được bài." />;
  if (!lesson || lesson.id !== lessonId) return <Skeleton height={320} />;

  const shown = (i: Item) => i.status === 'published' || (withDrafts && i.status === 'draft');
  const itemsOf = (s: Section) => lesson.items.filter((i) => i.section === s && shown(i));

  const sets = itemsOf('exercise');
  /** The set opened from the list; back to the list when it is no longer shown (drafts switched off). */
  const openItem = openSet ? (sets.find((i) => i.id === openSet) ?? null) : null;

  const exit = () => navigate(curriculumPath(curriculumId), { state: { focusLesson: lesson.id } });

  const panel = (section: Section) => {
    const list = itemsOf(section);
    return (
      <div>
        <div className="cur-rv-bar" role="toolbar" aria-label="Xem như học viên">
          <strong>{SECTION_TITLES[section]}</strong>
          <span className="small muted">{M.previewNote}</span>
          <span className="grow" />
          <Switch checked={withDrafts} onChange={setWithDrafts} label="Gồm cả mục Nháp" />
          <SegmentedControl
            aria-label="Chế độ hiển thị"
            value={viewport}
            onChange={(v) => {
              setViewport(v);
              writePref(VIEWPORT_PREF, v);
            }}
            options={[
              { value: 'web', label: 'Web' },
              { value: 'mobile', label: 'Mobile' },
            ]}
          />
        </div>
        <div className={`pv-frame pv-frame--${viewport}`}>
          <div className="pv-frame__device" ref={section === 'lesson' ? setDevice : undefined}>
            <div className="pv-frame__screen" data-viewport={viewport}>
              {list.length === 0 ? (
                <p className="muted pv-empty">
                  {section === 'lesson' ? M.noPublishedSteps : M.noPublishedSets}
                </p>
              ) : section === 'lesson' ? (
                // 004 AC-7.6, AC-16.3: the S03 lesson page itself.
                <LessonPreview
                  title={lesson.name}
                  items={list}
                  layout={viewport === 'web' ? 'wide' : 'narrow'}
                  sheetContainer={viewport === 'mobile' ? device : null}
                />
              ) : openItem ? (
                // 005 AC-18.6: one set as on S05 while doing it, opened on page 1.
                <article className="pv-item" aria-label={openItem.title || 'Bộ bài tập'}>
                  <Button variant="outline" size="sm" onClick={() => setOpenSet(null)}>
                    <Icon name="back" size={16} />
                    Về danh sách bộ bài tập
                  </Button>
                  <header className="pv-item__head">
                    <h2>{openItem.title}</h2>
                    {openItem.status === 'draft' && <StatusChip status="draft" />}
                  </header>
                  <SetView
                    item={openItem}
                    stepTitle={(id) =>
                      lesson.items.find((i) => i.id === id && i.section === 'lesson')?.title ?? null
                    }
                    answers={answers}
                    onAnswer={(id, a) => setAnswers((all) => ({ ...all, [id]: a }))}
                    index={setIndex[openItem.id] ?? 0}
                    onMove={(k) => setSetIndex((all) => ({ ...all, [openItem.id]: k }))}
                  />
                </article>
              ) : (
                // AC-16.3: the list of sets as on S11 (10 per page when more than 10).
                <SetList
                  items={list}
                  page={listPage}
                  onPage={setListPage}
                  keyOf={(i) => i.id}
                  renderRow={(item, n) => (
                    <button
                      type="button"
                      className="hv-row"
                      onClick={() => {
                        setSetIndex((all) => ({ ...all, [item.id]: 0 }));
                        setOpenSet(item.id);
                      }}
                    >
                      <span className="hv-row__no">{n}</span>
                      <span className="hv-row__main">
                        <span className="hv-row__title">{item.title}</span>
                        <span className="hv-row__chips">
                          <span className="small">{questionCount(item)} câu</span>
                          {item.status === 'draft' && <StatusChip status="draft" />}
                        </span>
                      </span>
                      <Icon name="fwd" size={18} />
                    </button>
                  )}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section aria-labelledby="t21-title" data-screen="T21">
      <Crumbs
        items={[
          { label: 'Giáo trình', to: curriculaPath },
          { label: lesson.curriculumName, to: curriculumPath(curriculumId) },
          { label: `Xem như học viên · ${lesson.name}` },
        ]}
      />
      <div className="page-head">
        <div className="page-head__text">
          <h1 id="t21-title" className="page-title">
            Xem như học viên
          </h1>
          <div className="page-sub cur-sub">
            <strong>{lesson.name}</strong>
            <StatusChip status={lesson.status} />
            <span>{lesson.curriculumName}</span>
          </div>
        </div>
        <div className="page-head__actions">
          <Button onClick={exit}>
            <Icon name="close" size={18} />
            Thoát xem trước
          </Button>
        </div>
      </div>
      {lesson.status === 'draft' && (
        <Notice tone="neutral" className="cur-notice">
          {M.draftLessonNotice}
        </Notice>
      )}
      <Tabs
        aria-label="Phần của bài"
        value={tab}
        onChange={(id) => setTab(id as Section)}
        items={(['lesson', 'exercise'] as const).map((s) => ({
          id: s,
          label: SECTION_TITLES[s],
          count: itemsOf(s).length,
          content: panel(s),
        }))}
      />
    </section>
  );
}

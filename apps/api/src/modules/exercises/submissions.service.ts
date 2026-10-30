import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  type LessonSets,
  SUBMISSION_NOTES,
  type SetSubmissions,
  type Submission,
  reviewRows,
  scorePercent,
  setContentSchema,
  vnDayEnd,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { WORKSPACE_DIRECTORY, type WorkspaceDirectory } from '../../common/directory/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { deadlineOf, isHidden } from '../classes/class-visibility.js';
import { CLASS_MODEL, type ClassDoc } from '../classes/classes.model.js';
import { LESSON_MODEL, type LessonDoc } from '../curriculum/curriculum.model.js';
import { ATTEMPT_MODEL, type AttemptDoc } from './exercises.model.js';

const oid = (id: string) => {
  if (!Types.ObjectId.isValid(id)) throw notFound();
  return new Types.ObjectId(id);
};

/** T14 "Xem bài nộp" of the GV (REQ-20): read-only, A05 for anything not of the caller's workspace. */
@Injectable()
export class SubmissionsService {
  constructor(
    @InjectModel(ATTEMPT_MODEL) private readonly attempts: Model<AttemptDoc>,
    @InjectModel(LESSON_MODEL) private readonly lessons: Model<LessonDoc>,
    @InjectModel(CLASS_MODEL) private readonly classes: Model<ClassDoc>,
    @Inject(WORKSPACE_DIRECTORY) private readonly directory: WorkspaceDirectory,
  ) {}

  /** Submissions of every set of a Bài, all classes together (AC-18.1, AC-18.2). */
  async lessonSets(p: AuthPrincipal, lessonId: string): Promise<LessonSets> {
    const lesson = await scoped(this.lessons, p.workspaceId).findById(lessonId).lean<LessonDoc>();
    if (!lesson) throw notFound();
    const sets = lesson.items.filter((i) => i.section === 'exercise');
    const counts: { _id: Types.ObjectId; n: number }[] = await scoped(
      this.attempts,
      p.workspaceId,
    ).aggregate([
      { $match: { setId: { $in: sets.map((i) => i._id) }, status: 'submitted' } },
      { $group: { _id: '$setId', n: { $sum: 1 } } },
    ]);
    const by = new Map(counts.map((c) => [String(c._id), c.n]));
    return {
      sets: sets.map((i) => ({ id: String(i._id), submissions: by.get(String(i._id)) ?? 0 })),
    };
  }

  /** The submitted HV of one set in one class, newest first — the T04 entry to T14 (AC-20.1). */
  async setSubmissions(
    p: AuthPrincipal,
    q: { classId: string; setId: string },
  ): Promise<SetSubmissions> {
    const cls = await scoped(this.classes, p.workspaceId).findById(oid(q.classId)).lean<ClassDoc>();
    if (!cls) throw notFound();
    const done = await scoped(this.attempts, p.workspaceId)
      .find({ classId: cls._id, setId: oid(q.setId), status: 'submitted' })
      .sort({ submittedAt: -1 })
      .lean<AttemptDoc[]>();
    const deadline = deadlineOf(cls, q.setId);
    const names = await Promise.all(
      done.map((a) => this.directory.findUser(String(a.studentId), p.workspaceId)),
    );
    return {
      items: done.flatMap((a, i) => {
        if (!a.submittedAt) return [];
        const score = a.score ?? 0;
        const max = a.maxScore ?? 0;
        return [
          {
            student: { id: String(a.studentId), name: names[i]?.displayName ?? '—' },
            submittedAt: a.submittedAt.toISOString(),
            late: !!deadline && a.submittedAt > vnDayEnd(deadline),
            score,
            maxScore: max,
            percent: scorePercent(score, max),
          },
        ];
      }),
    };
  }

  async submission(
    p: AuthPrincipal,
    q: { classId: string; studentId: string; setId: string },
  ): Promise<Submission> {
    const attempt = await scoped(this.attempts, p.workspaceId)
      .findOne({
        classId: oid(q.classId),
        setId: oid(q.setId),
        studentId: oid(q.studentId),
        status: 'submitted',
      })
      .lean<AttemptDoc>();
    if (!attempt?.submittedAt) throw notFound();
    const [lesson, cls, student] = await Promise.all([
      scoped(this.lessons, p.workspaceId).findById(attempt.lessonId).lean<LessonDoc>(),
      scoped(this.classes, p.workspaceId).findById(attempt.classId).lean<ClassDoc>(),
      this.directory.findUser(q.studentId, p.workspaceId),
    ]);
    const item = lesson?.items.find((i) => String(i._id) === q.setId);
    const content = setContentSchema.safeParse(item?.content);
    if (!lesson || !cls || !item || !content.success) throw notFound();
    // AC-20.6: a hidden section or an archived set does not hide the submission from the GV; the deadline kept by 003
    // still decides "Nộp muộn" (edge case "Hạn nộp — section bị ẩn").
    const deadline = deadlineOf(cls, q.setId);
    const notes = [
      ...(isHidden(cls, lesson._id, 'exercise') ? [SUBMISSION_NOTES.hidden] : []),
      ...(item.status === 'archived' ? [SUBMISSION_NOTES.archived] : []),
    ];
    const score = attempt.score ?? 0;
    const max = attempt.maxScore ?? 0;
    const last = attempt.regrades?.at(-1);
    return {
      student: { id: q.studentId, name: student?.displayName ?? '—' },
      class: { id: String(cls._id), name: cls.name },
      lesson: { id: String(lesson._id), name: lesson.name },
      set: { id: q.setId, title: item.title },
      submittedAt: attempt.submittedAt.toISOString(),
      late: !!deadline && attempt.submittedAt > vnDayEnd(deadline),
      deadline,
      score,
      maxScore: max,
      percent: scorePercent(score, max),
      regrade: last ? { at: last.at.toISOString(), from: last.from, to: last.to } : null,
      notes,
      rows: reviewRows(
        content.data,
        attempt.answers ?? {},
        attempt.results ?? [],
        attempt.shuffles,
      ),
    };
  }
}

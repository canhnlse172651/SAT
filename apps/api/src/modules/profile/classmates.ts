import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { type Model, Types } from 'mongoose';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { StudentDirectory } from '../accounts/student-directory.js';
import { statusOf, todayOf } from '../classes/class-status.js';
import {
  CLASS_MODEL,
  type ClassDoc,
  MEMBER_MODEL,
  type MemberDoc,
} from '../classes/classes.model.js';

/**
 * 011 AC-10.1: two HV share a class when both accounts were activated (a locked account was — AC-11.3) and both are current
 * members of the same class that is Đang học or Đã kết thúc. Decides S12 (REQ-10) and who may see a profile photo
 * (AC-14.2).
 */
@Injectable()
export class Classmates {
  constructor(
    @InjectModel(MEMBER_MODEL) private readonly members: Model<MemberDoc>,
    @InjectModel(CLASS_MODEL) private readonly classes: Model<ClassDoc>,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly students: StudentDirectory,
  ) {}

  /** Activated (or locked after activation) HV among `ids`. */
  async activated(workspaceId: string, ids: readonly string[]): Promise<Set<string>> {
    const [infos, activatedAt] = await Promise.all([
      this.students.byIds(workspaceId, ids),
      this.students.activatedAt(workspaceId, ids),
    ]);
    return new Set(
      infos
        .filter((s) => s.status === 'active' || (s.status === 'locked' && activatedAt.has(s.id)))
        .map((s) => s.id),
    );
  }

  /** The common classes of `a` and `b` (started ones only), or [] when there are none. */
  async common(workspaceId: string, a: string, b: string): Promise<ClassDoc[]> {
    if (a === b || !Types.ObjectId.isValid(a) || !Types.ObjectId.isValid(b)) return [];
    const ok = await this.activated(workspaceId, [a, b]);
    if (!ok.has(a) || !ok.has(b)) return [];
    const rows = await scoped(this.members, workspaceId)
      .find({ studentId: { $in: [new Types.ObjectId(a), new Types.ObjectId(b)] }, removedAt: null })
      .select({ classId: 1, studentId: 1 })
      .lean<Pick<MemberDoc, 'classId' | 'studentId'>[]>();
    const ofA = new Set(
      rows.filter((r) => String(r.studentId) === a).map((r) => String(r.classId)),
    );
    const shared = [
      ...new Set(
        rows
          .filter((r) => String(r.studentId) === b && ofA.has(String(r.classId)))
          .map((r) => String(r.classId)),
      ),
    ];
    if (!shared.length) return [];
    const today = todayOf(this.clock);
    const docs = await scoped(this.classes, workspaceId)
      .find({ _id: { $in: shared.map((id) => new Types.ObjectId(id)) } })
      .lean<ClassDoc[]>();
    return docs.filter((c) => statusOf(c, today) !== 'upcoming');
  }
}

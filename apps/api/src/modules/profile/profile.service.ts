import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { type MyProfile, type ProfileClass, type StudentProfile, photoUrl } from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { StudentDirectory } from '../accounts/student-directory.js';
import { LearnClassesService } from '../classes/learn-classes.service.js';
import { ScoringService } from '../scoring/scoring.service.js';
import { Classmates } from './classmates.js';
import { PROFILE_MODEL, type PhotoRef, type ProfileDoc } from './profile.model.js';

/** Dev / test switches for QA (011 TC-006): make the ranking part of S10 fail. */
@Injectable()
export class ProfileFaults {
  standings = false;
}

export const photoOf = (p: PhotoRef | null | undefined) =>
  p
    ? { url: photoUrl(p.fileId, p.updatedAt.toISOString()), updatedAt: p.updatedAt.toISOString() }
    : null;

/** 011 REQ-1 … REQ-4, REQ-15: what S10 "Hồ sơ của tôi" shows. */
@Injectable()
export class ProfileService {
  private readonly log = new Logger('profile');

  constructor(
    @InjectModel(PROFILE_MODEL) private readonly profiles: Model<ProfileDoc>,
    private readonly students: StudentDirectory,
    private readonly learnClasses: LearnClassesService,
    private readonly scoring: ScoringService,
    private readonly faults: ProfileFaults,
    private readonly classmates: Classmates,
  ) {}

  /** The HV's profile row, or null when nothing was ever changed (every default applies). */
  async row(workspaceId: string, userId: string): Promise<ProfileDoc | null> {
    if (!Types.ObjectId.isValid(userId)) return null;
    return scoped(this.profiles, workspaceId)
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean<ProfileDoc>();
  }

  /** AC-1.1 … AC-4.5, AC-15.3: personal data, password hint, classes with progress and standing. */
  async me(p: AuthPrincipal): Promise<MyProfile> {
    const [user, classes, row] = await Promise.all([
      this.students.profileOf(p.workspaceId, p.userId),
      this.learnClasses.myClasses(p),
      this.row(p.workspaceId, p.userId),
    ]);
    if (!user) throw notFound();
    const started = classes.items.filter((c) => c.status !== 'upcoming').map((c) => c.id);
    let standings = new Map<string, { score: number; rank: number | null; total: number }>();
    let standingsError = false;
    try {
      if (this.faults.standings) throw new Error('fault: standings');
      standings = await this.scoring.standings(p.workspaceId, p.userId, started);
    } catch (err) {
      // AC-3.4: the rest of S10 still shows; the score / rank cells offer "Thử lại".
      standingsError = true;
      this.log.warn({ action: 'profile.standings', result: 'error', err: String(err) });
    }
    const items: ProfileClass[] = classes.items.map((c) => ({
      id: c.id,
      name: c.name,
      status: c.status,
      startDate: c.startDate,
      curriculum: c.curriculum,
      progress: c.status === 'upcoming' ? null : c.progress,
      standing:
        c.status === 'upcoming' || standingsError
          ? null
          : (standings.get(c.id) ?? { score: 0, rank: null, total: 0 }),
    }));
    const notice = row?.removedNotice;
    return {
      id: user.id,
      displayName: user.displayName,
      email: user.email,
      phone: user.phone,
      passwordFromEmail: user.passwordFromEmail,
      avatar: photoOf(row?.avatar),
      cover: photoOf(row?.cover),
      removedNotice:
        notice && (notice.avatar || notice.cover)
          ? { avatar: !!notice.avatar, cover: !!notice.cover }
          : null,
      classes: items,
      standingsError,
    };
  }

  /**
   * 011 S12 (REQ-8, REQ-10, REQ-11): another HV's profile for an HV viewer — only the classes they share, with the viewed
   * HV's progress, Điểm xếp hạng and rank there (AC-8.2); nothing else (AC-8.3). Every refusal is the same 404 (AC-10.3).
   */
  async student(p: AuthPrincipal, id: string): Promise<StudentProfile> {
    const common = await this.classmates.common(p.workspaceId, p.userId, id);
    if (!common.length) {
      this.log.warn({ action: 'profile.s12', result: 'denied' });
      throw notFound();
    }
    const [infos, row, cards, standings] = await Promise.all([
      this.students.byIds(p.workspaceId, [id]),
      this.row(p.workspaceId, id),
      this.learnClasses.classesOf(p.workspaceId, id, common),
      this.scoring.standings(
        p.workspaceId,
        id,
        common.map((c) => String(c._id)),
      ),
    ]);
    const info = infos[0];
    if (!info) throw notFound();
    return {
      id: info.id,
      displayName: info.displayName,
      avatar: photoOf(row?.avatar),
      cover: photoOf(row?.cover),
      classes: cards.map((c) => ({
        id: c.id,
        name: c.name,
        status: c.status,
        startDate: c.startDate,
        curriculum: c.curriculum,
        progress: c.progress,
        standing: standings.get(c.id) ?? { score: 0, rank: null, total: 0 },
      })),
    };
  }
}

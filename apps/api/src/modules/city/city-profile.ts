import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { type CityPlayerProfile, cityPlayerProfileSchema, classLine } from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { StudentDirectory } from '../accounts/student-directory.js';
import { statusOf, todayOf } from '../classes/class-status.js';
import {
  CLASS_MODEL,
  type ClassDoc,
  MEMBER_MODEL,
  type MemberDoc,
} from '../classes/classes.model.js';
import { FiguresReader } from '../profile/figures.module.js';
import { CityHub } from './city-hub.js';

const REAL_ID = /^[a-f0-9]{24}$/;
const BOT_ID = /^bot-\d{1,4}$/;

/**
 * V26-106 (REQ-16): the "Hồ sơ" card of another HV met in the city — Họ tên, avatar, cover and the classes they are
 * learning now (011's class line), nothing else (AC-16.4). Only while both the caller and that HV are in the workspace's
 * city; anything else is the uniform 404 (AC-16.8).
 */
@Injectable()
export class CityProfiles {
  private readonly log = new Logger('city');

  constructor(
    private readonly hub: CityHub,
    private readonly students: StudentDirectory,
    private readonly figures: FiguresReader,
    @Inject(CLOCK) private readonly clock: Clock,
    @InjectModel(MEMBER_MODEL) private readonly members: Model<MemberDoc>,
    @InjectModel(CLASS_MODEL) private readonly classes: Model<ClassDoc>,
  ) {}

  async view(p: AuthPrincipal, id: string): Promise<CityPlayerProfile> {
    const known = REAL_ID.test(id) || BOT_ID.test(id);
    const deny = (reason: string) => {
      // ids only — never names (NFR-7); an id that is not one is not logged
      this.log.log({
        action: 'city.profile.view',
        result: 'denied',
        reason,
        userId: p.userId,
        ...(known ? { targetId: id } : {}),
      });
      return notFound();
    };
    if (!known) throw deny('id');
    if (id === p.userId) throw deny('self');
    if (!this.hub.isIn(p.workspaceId, p.userId)) throw deny('viewerNotInCity');
    if (!this.hub.isIn(p.workspaceId, id)) throw deny('notInCity');

    let card: CityPlayerProfile;
    if (BOT_ID.test(id)) {
      // dev / test bots (`/api/dev/city/bots`) have a name only: default photos, no class
      card = {
        id,
        name: this.hub.nameOf(p.workspaceId, id) ?? id,
        avatarUrl: null,
        coverUrl: null,
        classLine: classLine([]),
      };
    } else {
      const [info] = await this.students.byIds(p.workspaceId, [id]);
      if (!info) throw deny('notStudent');
      const [photos, names] = await Promise.all([
        this.figures.photos(p.workspaceId, id),
        this.learning(p.workspaceId, id),
      ]);
      card = {
        id: info.id,
        name: info.displayName,
        avatarUrl: photos.avatar,
        coverUrl: photos.cover,
        classLine: classLine(names),
      };
    }
    this.log.log({ action: 'city.profile.view', result: 'ok', userId: p.userId, targetId: id });
    // the contract is strict: nothing private can slip into the card (AC-16.4)
    return cityPlayerProfileSchema.parse(card);
  }

  /** Names of the classes `studentId` is a member of that are Đang học today, in S01 / S10 order (newest start first). */
  private async learning(workspaceId: string, studentId: string): Promise<string[]> {
    const rows = await scoped(this.members, workspaceId)
      .find({ studentId: new Types.ObjectId(studentId), removedAt: null })
      .select({ classId: 1 })
      .lean<Pick<MemberDoc, 'classId'>[]>();
    if (!rows.length) return [];
    const docs = await scoped(this.classes, workspaceId)
      .find({ _id: { $in: rows.map((r) => r.classId) } })
      .select({ name: 1, startDate: 1, endDate: 1 })
      .lean<Pick<ClassDoc, '_id' | 'name' | 'startDate' | 'endDate'>[]>();
    const today = todayOf(this.clock);
    return docs
      .filter((c) => statusOf(c, today) === 'active')
      .sort(
        (a, b) =>
          b.startDate.localeCompare(a.startDate) || String(a._id).localeCompare(String(b._id)),
      )
      .map((c) => c.name);
  }
}

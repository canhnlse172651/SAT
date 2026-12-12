import { Global, Inject, Injectable, Logger, Module } from '@nestjs/common';
import { InjectModel, MongooseModule } from '@nestjs/mongoose';
import { photoUrl } from '@sat/shared';
import { type Model, Types } from 'mongoose';
import { FILE_STORAGE, type FileStorage } from '../../common/ports/index.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { FIGURE_CONVERSION } from '../game/figure-conversion.port.js';
import { FigureConversion } from './figure-conversion.js';
import { PROFILE_MODEL, type PhotoRef, type ProfileDoc, profileSchema } from './profile.model.js';

const oids = (ids: readonly string[]) =>
  ids.filter((id) => Types.ObjectId.isValid(id)).map((id) => new Types.ObjectId(id));

const urlOf = (p: PhotoRef | null | undefined): string | null =>
  p ? photoUrl(p.fileId, p.updatedAt.toISOString()) : null;

/**
 * What other modules read from 011 without importing it: saved figure codes (008 S09 stage, AC-7.8), avatar
 * addresses (S09, S02 members, T11, T04 — AC-12.1, AC-12.2) and photos of the 020 "Hồ sơ" card (V26-106). Avoids a module
 * cycle (011 reads 008's ranks).
 */
@Injectable()
export class FiguresReader {
  constructor(@InjectModel(PROFILE_MODEL) private readonly profiles: Model<ProfileDoc>) {}

  private async rows(workspaceId: string, userIds: readonly string[]) {
    const ids = oids(userIds);
    if (!ids.length) return [];
    return scoped(this.profiles, workspaceId)
      .find({ userId: { $in: ids } })
      .select({ userId: 1, figure: 1, avatar: 1 })
      .lean<Pick<ProfileDoc, 'userId' | 'figure' | 'avatar'>[]>();
  }

  /** Saved figure code per HV; an HV without one is absent (= the default figure). */
  async codes(workspaceId: string, userIds: readonly string[]): Promise<Map<string, string>> {
    const rows = await this.rows(workspaceId, userIds);
    return new Map(rows.flatMap((r) => (r.figure ? [[String(r.userId), r.figure]] : [])));
  }

  /** 020 V26-106 ("Hồ sơ" card in the city): one HV's avatar and cover addresses, null = the default photo. */
  async photos(
    workspaceId: string,
    userId: string,
  ): Promise<{ avatar: string | null; cover: string | null }> {
    const [id] = oids([userId]);
    if (!id) return { avatar: null, cover: null };
    const row = await scoped(this.profiles, workspaceId)
      .findOne({ userId: id })
      .select({ avatar: 1, cover: 1 })
      .lean<Pick<ProfileDoc, 'avatar' | 'cover'>>();
    return { avatar: urlOf(row?.avatar), cover: urlOf(row?.cover) };
  }

  /** Avatar address per HV; an HV on the default avatar is absent. */
  async avatars(workspaceId: string, userIds: readonly string[]): Promise<Map<string, string>> {
    const rows = await this.rows(workspaceId, userIds);
    return new Map(
      rows.flatMap((r) => {
        const url = urlOf(r.avatar);
        return url ? [[String(r.userId), url]] : [];
      }),
    );
  }
}

/**
 * 011 AC-11.4, AC-18.3: a deleted HV's profile — photos and figure — goes at once (called by 003's `onStudentDeleted`).
 */
@Injectable()
export class ProfilePurge {
  private readonly log = new Logger('profile');

  constructor(
    @InjectModel(PROFILE_MODEL) private readonly profiles: Model<ProfileDoc>,
    @Inject(FILE_STORAGE) private readonly files: FileStorage,
  ) {}

  async purge(workspaceId: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId)) return;
    const scope = scoped(this.profiles, workspaceId);
    const row = await scope.findOne({ userId: new Types.ObjectId(userId) }).lean<ProfileDoc>();
    if (!row) return;
    await scope.deleteMany({ userId: new Types.ObjectId(userId) });
    for (const fileId of [row.avatar?.fileId, row.cover?.fileId])
      if (fileId) await this.files.delete(fileId).catch(() => undefined);
    this.log.log({ action: 'profile.purge', result: 'ok' });
  }
}

/**
 * 011's data shared with 008 and 003 (global, like 003's ports), and the conversion gift (REQ-19) that 017's Store reaches
 * through `FIGURE_CONVERSION` (contracts/ports.ts §5).
 */
@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: PROFILE_MODEL, schema: profileSchema }])],
  providers: [
    FiguresReader,
    ProfilePurge,
    FigureConversion,
    { provide: FIGURE_CONVERSION, useExisting: FigureConversion },
  ],
  exports: [FiguresReader, ProfilePurge, FigureConversion, FIGURE_CONVERSION, MongooseModule],
})
export class ProfileFiguresModule {}

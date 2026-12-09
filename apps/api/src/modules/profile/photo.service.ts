import type { Readable } from 'node:stream';
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  ERROR_CODES,
  PHOTO_LIMITS,
  PROFILE_MESSAGES as M,
  type GvPhoto,
  type PhotoKind,
  type ProfilePhoto,
  photoUrl,
  sniffImageType,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock, FILE_STORAGE, type FileStorage } from '../../common/ports/index.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { AppError } from '../../errors.js';
import { StudentDirectory } from '../accounts/student-directory.js';
import { Classmates } from './classmates.js';
import { imageSize, stripJpegMetadata } from './photo-bytes.js';
import { PHOTO_VIEWERS, type PhotoViewers } from './photo-viewers.port.js';
import { PROFILE_MODEL, type ProfileDoc } from './profile.model.js';
import { photoOf } from './profile.service.js';

const DAY_MS = 24 * 3600 * 1000;

/**
 * 011 REQ-5 … REQ-7, REQ-14: the HV's avatar and cover. Only the cropped image the browser produced is stored (AC-14.5);
 * a replaced or removed photo is deleted at once (AC-14.4); photos are served only to the owner, an HV with a common class
 * and the GV of the workspace (AC-14.2, AC-14.3) — and, since V26-106, an HV who currently sees the owner in the
 * workspace's online city (020 REQ-16, `PHOTO_VIEWERS`).
 */
@Injectable()
export class PhotoService {
  private readonly log = new Logger('profile');

  constructor(
    @InjectModel(PROFILE_MODEL) private readonly profiles: Model<ProfileDoc>,
    @Inject(FILE_STORAGE) private readonly files: FileStorage,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly classmates: Classmates,
    private readonly students: StudentDirectory,
    @Optional() @Inject(PHOTO_VIEWERS) private readonly viewers?: PhotoViewers,
  ) {}

  private filter(workspaceId: string, userId: string) {
    return { workspaceId: new Types.ObjectId(workspaceId), userId: new Types.ObjectId(userId) };
  }

  private async drop(fileId: string | undefined | null): Promise<void> {
    if (fileId) await this.files.delete(fileId).catch(() => undefined);
  }

  /** AC-5.3: stores the cropped image as the HV's new photo of `kind`. */
  async save(p: AuthPrincipal, kind: PhotoKind, body: unknown): Promise<ProfilePhoto> {
    const raw = body instanceof Uint8Array ? body : null;
    const type = raw ? sniffImageType(raw) : null;
    // REQ-6 on what reached the server: by content, the exact cropped size, at most 1 MB.
    if (!raw || !type || raw.byteLength > PHOTO_LIMITS.maxUploadBytes)
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, M.badType, { field: 'photo' });
    const size = imageSize(raw, type);
    const want = PHOTO_LIMITS.output[kind];
    if (!size || size.width !== want.w || size.height !== want.h)
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, M.unreadable, { field: 'photo' });

    const now = this.clock.now();
    const row = await scoped(this.profiles, p.workspaceId)
      .findOne({ userId: new Types.ObjectId(p.userId) })
      .lean<ProfileDoc>();
    // AC-6.6: at most 20 saves (avatar and cover together) in any 24 h.
    const recent = (row?.photoSaves ?? []).filter((t) => now.getTime() - t.getTime() < DAY_MS);
    if (recent.length >= PHOTO_LIMITS.savesPerDay) {
      this.log.warn({ action: 'profile.photo.save', kind, result: 'rate_limited' });
      throw new AppError(429, ERROR_CODES.RATE_LIMITED, M.rateLimited);
    }

    const bytes = type === 'image/jpeg' ? stripJpegMetadata(raw) : raw;
    const ext = type === 'image/jpeg' ? 'jpg' : type.slice(6);
    const meta = await this.files.put({
      workspaceId: p.workspaceId,
      ownerId: p.userId,
      filename: `${kind === 'avatar' ? 'anh-dai-dien' : 'anh-bia'}.${ext}`,
      contentType: type,
      bytes,
    });
    const ref = { fileId: meta.id, updatedAt: now };
    // Upsert: scoped() has no upsert, so the workspace is put in the filter explicitly (same isolation).
    await this.profiles.updateOne(
      this.filter(p.workspaceId, p.userId),
      {
        $set: { [kind]: ref, photoSaves: [...recent, now] },
        $setOnInsert: {
          [kind === 'avatar' ? 'cover' : 'avatar']: null,
          removedNotice: null,
          figure: null,
          figureSavedAt: null,
        },
        $inc: { version: 1 },
      },
      { upsert: true },
    );
    await this.drop(row?.[kind]?.fileId);
    this.log.log({ action: 'profile.photo.save', kind, result: 'ok' });
    return photoOf(ref);
  }

  /** AC-7.1: back to the default photo of `kind`. */
  async remove(p: AuthPrincipal, kind: PhotoKind): Promise<void> {
    const row = await scoped(this.profiles, p.workspaceId)
      .findOne({ userId: new Types.ObjectId(p.userId) })
      .lean<ProfileDoc>();
    const old = row?.[kind]?.fileId;
    if (!old) return;
    await scoped(this.profiles, p.workspaceId).updateOne(
      { userId: new Types.ObjectId(p.userId) },
      { $set: { [kind]: null }, $inc: { version: 1 } },
    );
    await this.drop(old);
    this.log.log({ action: 'profile.photo.remove', kind, by: 'HV', result: 'ok' });
  }

  /** AC-14.2, AC-14.3 (+ 020 V26-106): the photo file if `p` may see it; one 404 for everything else. */
  async open(
    p: AuthPrincipal,
    fileId: string,
  ): Promise<{ stream: Readable; contentType: string; size: number }> {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(fileId)) throw notFound();
    const owner = await scoped(this.profiles, p.workspaceId)
      .findOne({ $or: [{ 'avatar.fileId': fileId }, { 'cover.fileId': fileId }] })
      .select({ userId: 1 })
      .lean<Pick<ProfileDoc, 'userId'>>();
    if (!owner) throw notFound();
    const ownerId = String(owner.userId);
    const inCity = this.viewers?.sees(p.workspaceId, p.userId, ownerId) ?? false;
    if (p.role === 'HV' && ownerId !== p.userId && !inCity) {
      const common = await this.classmates.common(p.workspaceId, p.userId, ownerId);
      if (!common.length) throw notFound();
    }
    const found = await this.files.get(fileId);
    if (!found || found.metadata.workspaceId !== p.workspaceId) {
      found?.stream.destroy();
      throw notFound();
    }
    return {
      stream: found.stream,
      contentType: found.metadata.contentType,
      size: found.metadata.size,
    };
  }

  /* ---------- GV (REQ-12, REQ-13) ---------- */

  private async studentOf(p: AuthPrincipal, id: string) {
    const info = (await this.students.byIds(p.workspaceId, [id]))[0];
    // AC-13.4: another workspace's or a missing student is the same 404.
    if (!info) throw notFound();
    return info;
  }

  /** AC-12.3: what the GV's photo viewer shows. */
  async gvView(p: AuthPrincipal, id: string, kind: PhotoKind): Promise<GvPhoto> {
    const info = await this.studentOf(p, id);
    const row = await scoped(this.profiles, p.workspaceId)
      .findOne({ userId: new Types.ObjectId(id) })
      .lean<ProfileDoc>();
    const ref = row?.[kind];
    return {
      kind,
      displayName: info.displayName,
      photo: ref
        ? {
            fileId: ref.fileId,
            url: photoUrl(ref.fileId, ref.updatedAt.toISOString()),
            updatedAt: ref.updatedAt.toISOString(),
          }
        : null,
    };
  }

  /**
   * AC-13.1 … AC-13.3: removes the photo the GV was looking at (`expected` file id) and leaves a notice for the HV; a
   * photo the HV replaced or removed meanwhile is not touched (409 with the current photo).
   */
  async gvRemove(p: AuthPrincipal, id: string, kind: PhotoKind, expected: string): Promise<void> {
    await this.studentOf(p, id);
    const scope = scoped(this.profiles, p.workspaceId);
    const row = await scope.findOne({ userId: new Types.ObjectId(id) }).lean<ProfileDoc>();
    const current = row?.[kind]?.fileId ?? null;
    if (!current || current !== expected) {
      this.log.warn({ action: 'profile.photo.remove', kind, by: 'GV', result: 'changed' });
      throw new AppError(409, ERROR_CODES.CONFLICT, M.photoChanged, {
        photo: (await this.gvView(p, id, kind)).photo,
      });
    }
    const notice = row?.removedNotice;
    await scope.updateOne(
      { userId: new Types.ObjectId(id), [`${kind}.fileId`]: current },
      {
        $set: {
          [kind]: null,
          removedNotice: {
            avatar: kind === 'avatar' || !!notice?.avatar,
            cover: kind === 'cover' || !!notice?.cover,
            at: this.clock.now(),
          },
        },
        $inc: { version: 1 },
      },
    );
    await this.drop(current);
    this.log.log({ action: 'profile.photo.remove', kind, by: 'GV', result: 'ok' });
  }

  /** AC-13.2: "Đã hiểu" clears the HV's notice. */
  async ackNotice(p: AuthPrincipal): Promise<void> {
    await scoped(this.profiles, p.workspaceId).updateOne(
      { userId: new Types.ObjectId(p.userId) },
      { $set: { removedNotice: null } },
    );
  }

  /** The tab dot of AC-13.2, without loading the whole profile. */
  async notice(
    p: AuthPrincipal,
  ): Promise<{ removedNotice: { avatar: boolean; cover: boolean } | null }> {
    const row = await scoped(this.profiles, p.workspaceId)
      .findOne({ userId: new Types.ObjectId(p.userId) })
      .select({ removedNotice: 1 })
      .lean<Pick<ProfileDoc, 'removedNotice'>>();
    const n = row?.removedNotice;
    return {
      removedNotice: n && (n.avatar || n.cover) ? { avatar: !!n.avatar, cover: !!n.cover } : null,
    };
  }
}

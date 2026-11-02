import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  Req,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { type PhotoKind, photoKindSchema } from '@sat/shared';
import type { Request, Response } from 'express';
import { InjectModel } from '@nestjs/mongoose';
import { type Model, Types } from 'mongoose';
import { z } from 'zod';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Public, Roles } from '../../common/auth/decorators.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { parse } from '../../common/validation/parse.js';
import { PROFILE_MODEL, type ProfileDoc } from './profile.model.js';
import { FigureConversion } from './figure-conversion.js';
import { FigureService } from './figure.service.js';
import { PhotoService } from './photo.service.js';
import { ProfileFaults, ProfileService } from './profile.service.js';

/** 011 S10 "Hồ sơ của tôi" (REQ-1 … REQ-4, REQ-15). */
@Roles('HV')
@Controller('me/profile')
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  me(@CurrentUser() p: AuthPrincipal) {
    return this.profile.me(p);
  }
}

/** 011 S12 "Hồ sơ học viên" for an HV viewer (REQ-8, REQ-10); a GV gets 404 here (A05, AC-10.5). */
@Roles('HV')
@Controller('students')
export class StudentProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get(':id/profile')
  get(@CurrentUser() p: AuthPrincipal, @Param('id') id: string) {
    return this.profile.student(p, id);
  }
}

/** 011 "Nhân vật của tôi" (REQ-16 … REQ-18): the HV's own figure only; GV → 404 (AC-18.2). */
@Roles('HV')
@Controller('me/figure')
export class FigureController {
  constructor(private readonly figures: FigureService) {}

  @Get()
  get(@CurrentUser() p: AuthPrincipal) {
    return this.figures.get(p);
  }

  /** "Trang bị của tôi" (AC-16.12): ids of the items the HV owns (017). */
  @Get('items')
  items(@CurrentUser() p: AuthPrincipal) {
    return this.figures.items(p);
  }

  @Put()
  save(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.figures.save(p, body);
  }

  @Delete()
  reset(@CurrentUser() p: AuthPrincipal) {
    return this.figures.reset(p);
  }
}

/** Dev / test only (registered with `devHelpers`): QA switches and a look at the stored profile (011 TC-006, TC-035). */
@Public()
@Controller('dev/profile')
export class ProfileDevController {
  constructor(
    private readonly faults: ProfileFaults,
    @InjectModel(PROFILE_MODEL) private readonly profiles: Model<ProfileDoc>,
    private readonly conversion: FigureConversion,
  ) {}

  /**
   * AC-19.1 QA: stores a raw figure code (e.g. a legacy 10-character one) as the previous image would, clearing the
   * conversion marker — the only endpoint that clears it (analysis N3).
   */
  @Post('figure')
  @HttpCode(204)
  async setFigureCode(@Body() body: unknown): Promise<void> {
    const b = parse(
      z.strictObject({
        userId: z.string().regex(/^[0-9a-f]{24}$/),
        code: z.string().max(16).nullable(),
      }),
      body,
    );
    const userId = new Types.ObjectId(b.userId);
    const user = await this.profiles.db
      .collection<{ _id: Types.ObjectId; workspaceId: Types.ObjectId }>('users')
      .findOne({ _id: userId }, { projection: { workspaceId: 1 } });
    if (!user) throw notFound();
    await this.profiles.updateOne(
      { workspaceId: user.workspaceId, userId },
      {
        $set: { figure: b.code, figureSavedAt: b.code ? new Date() : null, figureGiftCode: null },
        $setOnInsert: { avatar: null, cover: null, removedNotice: null, photoSaves: [] },
        $inc: { version: 1 },
      },
      { upsert: true },
    );
  }

  /** AC-19.1 QA: the boot batch, now; it clears no marker, so a second call reports `scanned: 0`. */
  @Post('convert-figures')
  @HttpCode(200)
  convertFigures() {
    return this.conversion.runBatch();
  }

  @Post('faults')
  @HttpCode(204)
  setFaults(@Body() body: unknown): void {
    const f = parse(z.object({ standings: z.boolean().optional() }), body);
    if (f.standings !== undefined) this.faults.standings = f.standings;
  }

  /** Whether an HV still has a stored profile, photos or figure (AC-11.4, AC-18.3). */
  @Get(':userId')
  async stored(@Param('userId') userId: string) {
    if (!Types.ObjectId.isValid(userId)) return { exists: false };
    const row = await this.profiles
      .findOne({ userId: new Types.ObjectId(userId) })
      .lean<ProfileDoc>();
    return {
      exists: !!row,
      avatar: row?.avatar?.fileId ?? null,
      cover: row?.cover?.fileId ?? null,
      figure: row?.figure ?? null,
      figureGiftCode: row?.figureGiftCode ?? null,
    };
  }
}

const kindOf = (kind: string): PhotoKind => {
  const r = photoKindSchema.safeParse(kind);
  if (!r.success) throw notFound();
  return r.data;
};

/** 011 REQ-5, REQ-7: the HV's own avatar / cover. The body is the cropped image itself (≤ 1 MB). */
@Roles('HV')
@Controller('me/profile/photos')
export class PhotoController {
  constructor(private readonly photos: PhotoService) {}

  @Post(':kind')
  save(@CurrentUser() p: AuthPrincipal, @Param('kind') kind: string, @Req() req: Request) {
    return this.photos.save(p, kindOf(kind), req.body as unknown);
  }

  @Delete(':kind')
  @HttpCode(204)
  async remove(@CurrentUser() p: AuthPrincipal, @Param('kind') kind: string): Promise<void> {
    await this.photos.remove(p, kindOf(kind));
  }
}

/** 011 AC-13.2: the removal notice of the HV's photos ("Đã hiểu", the dot on "Tài khoản"). */
@Roles('HV')
@Controller('me/profile/notice')
export class NoticeController {
  constructor(private readonly photos: PhotoService) {}

  @Get()
  get(@CurrentUser() p: AuthPrincipal) {
    return this.photos.notice(p);
  }

  @Post('ack')
  @HttpCode(204)
  async ack(@CurrentUser() p: AuthPrincipal): Promise<void> {
    await this.photos.ackNotice(p);
  }
}

/** 011 REQ-12, REQ-13: the GV's photo viewer and "Gỡ ảnh" (own workspace only, AC-13.4). */
@Roles('GV')
@Controller('students')
export class GvPhotoController {
  constructor(private readonly photos: PhotoService) {}

  @Get(':id/photos/:kind')
  view(@CurrentUser() p: AuthPrincipal, @Param('id') id: string, @Param('kind') kind: string) {
    return this.photos.gvView(p, id, kindOf(kind));
  }

  @Delete(':id/photos/:kind')
  @HttpCode(204)
  async remove(
    @CurrentUser() p: AuthPrincipal,
    @Param('id') id: string,
    @Param('kind') kind: string,
    @Query() query: unknown,
  ): Promise<void> {
    const { expected } = parse(z.object({ expected: z.string().min(1).max(64) }), query);
    await this.photos.gvRemove(p, id, kindOf(kind), expected);
  }
}

/** 011 AC-14.2, AC-14.3: a profile photo, only for the owner, an HV with a common class and the GV of the workspace. */
@Roles('HV', 'GV')
@Controller('profile-photos')
export class ProfilePhotoController {
  constructor(private readonly photos: PhotoService) {}

  @Get(':fileId')
  async get(
    @CurrentUser() p: AuthPrincipal,
    @Param('fileId') fileId: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const photo = await this.photos.open(p, fileId);
    // The address carries a version; a short cache keeps a replaced photo from lingering (AC-14.4).
    res.setHeader('Cache-Control', 'private, max-age=60');
    return new StreamableFile(photo.stream, { type: photo.contentType, length: photo.size });
  }
}

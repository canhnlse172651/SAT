import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Put,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { saveAttemptBodySchema, submitBodySchema } from '@sat/shared';
import type { Response } from 'express';
import { z } from 'zod';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { FILE_STORAGE, type FileStorage } from '../../common/ports/storage.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { parse } from '../../common/validation/parse.js';
import { StepFilesService } from '../steps/step-files.service.js';
import { LearnExercisesService } from './learn-exercises.service.js';

const signedQuery = z.object({
  exp: z.coerce.number().int().positive(),
  sig: z.string().min(10).max(100),
});

/** S05 / S06 of the HV (REQ-14 … REQ-17): the start screen, the one attempt, autosave, submission, review. */
@Roles('HV')
@Controller('learn/classes/:classId/sets/:setId')
export class LearnExercisesController {
  constructor(
    private readonly learn: LearnExercisesService,
    private readonly files: StepFilesService,
    @Inject(FILE_STORAGE) private readonly storage: FileStorage,
  ) {}

  @Get()
  view(
    @CurrentUser() p: AuthPrincipal,
    @Param('classId') classId: string,
    @Param('setId') setId: string,
  ) {
    return this.learn.view(p, classId, setId);
  }

  @Post('start')
  @HttpCode(200)
  start(
    @CurrentUser() p: AuthPrincipal,
    @Param('classId') classId: string,
    @Param('setId') setId: string,
  ) {
    return this.learn.start(p, classId, setId);
  }

  @Put('attempt')
  save(
    @CurrentUser() p: AuthPrincipal,
    @Param('classId') classId: string,
    @Param('setId') setId: string,
    @Body() body: unknown,
  ) {
    return this.learn.save(p, classId, setId, parse(saveAttemptBodySchema, body));
  }

  @Post('submit')
  @HttpCode(200)
  submit(
    @CurrentUser() p: AuthPrincipal,
    @Param('classId') classId: string,
    @Param('setId') setId: string,
    @Body() body: unknown,
  ) {
    return this.learn.submit(p, classId, setId, parse(submitBodySchema, body));
  }

  @Get('review')
  review(
    @CurrentUser() p: AuthPrincipal,
    @Param('classId') classId: string,
    @Param('setId') setId: string,
  ) {
    return this.learn.review(p, classId, setId);
  }

  /** A question / option image through the signed link of S05 / S06 (AC-8.9, AC-3.4). */
  @Get('files/:fileId')
  async image(
    @CurrentUser() p: AuthPrincipal,
    @Param('classId') classId: string,
    @Param('setId') setId: string,
    @Param('fileId') fileId: string,
    @Query() query: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const signed = signedQuery.safeParse(query);
    if (!signed.success) throw notFound();
    await this.learn.image(p, classId, setId, fileId, signed.data);
    const row = await this.files.find(p.workspaceId, fileId);
    const found = row ? await this.storage.get(fileId) : null;
    if (!row || !found) throw notFound();
    res.setHeader('Cache-Control', 'private, max-age=300');
    return new StreamableFile(found.stream, {
      type: row.contentType,
      length: row.size,
      disposition: `inline; filename*=UTF-8''${encodeURIComponent(row.name)}`,
    });
  }
}

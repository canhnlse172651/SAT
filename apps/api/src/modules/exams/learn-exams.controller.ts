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
import { examHolderBodySchema, examSaveAnswersSchema, examSubmitSchema } from '@sat/shared';
import type { Response } from 'express';
import { z } from 'zod';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { FILE_STORAGE, type FileStorage } from '../../common/ports/storage.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { parse } from '../../common/validation/parse.js';
import { StepFilesService } from '../steps/step-files.service.js';
import { LearnExamsService } from './learn-exams.service.js';

const signedQuery = z.object({
  exp: z.coerce.number().int().positive(),
  sig: z.string().min(10).max(100),
});

/** S07 / S08 of the HV (REQ-7 … REQ-12, REQ-14): list, lobby / result, the one attempt, autosave, submit, clock. */
@Roles('HV')
@Controller('learn/exams')
export class LearnExamsController {
  constructor(
    private readonly learn: LearnExamsService,
    private readonly files: StepFilesService,
    @Inject(FILE_STORAGE) private readonly storage: FileStorage,
  ) {}

  /** A question / option image of the exam through the signed link of S08 (005 AC-8.9). */
  @Get(':id/files/:fileId')
  async image(
    @CurrentUser() p: AuthPrincipal,
    @Param('id') id: string,
    @Param('fileId') fileId: string,
    @Query() query: unknown,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const signed = signedQuery.safeParse(query);
    if (!signed.success) throw notFound();
    await this.learn.image(p, id, fileId, signed.data);
    const row = await this.files.find(p.workspaceId, fileId);
    const found = row ? await this.storage.get(fileId) : null;
    if (!row || !found) throw notFound();
    // Never kept by the browser: access ends with the attempt (AC-16.3), and another account may use the same device.
    res.setHeader('Cache-Control', 'private, no-store');
    return new StreamableFile(found.stream, {
      type: row.contentType,
      length: row.size,
      disposition: `inline; filename*=UTF-8''${encodeURIComponent(row.name)}`,
    });
  }

  @Get()
  list(@CurrentUser() p: AuthPrincipal) {
    return this.learn.list(p);
  }

  @Get(':id')
  view(@CurrentUser() p: AuthPrincipal, @Param('id') id: string) {
    return this.learn.view(p, id);
  }

  @Post(':id/start')
  @HttpCode(200)
  start(@CurrentUser() p: AuthPrincipal, @Param('id') id: string, @Body() body: unknown) {
    return this.learn.start(p, id, parse(examHolderBodySchema, body).holder);
  }

  @Post(':id/open')
  @HttpCode(200)
  open(@CurrentUser() p: AuthPrincipal, @Param('id') id: string, @Body() body: unknown) {
    return this.learn.open(p, id, parse(examHolderBodySchema, body).holder);
  }

  @Put(':id/attempt')
  save(@CurrentUser() p: AuthPrincipal, @Param('id') id: string, @Body() body: unknown) {
    return this.learn.save(p, id, parse(examSaveAnswersSchema, body));
  }

  @Post(':id/submit')
  @HttpCode(200)
  submit(@CurrentUser() p: AuthPrincipal, @Param('id') id: string, @Body() body: unknown) {
    return this.learn.submit(p, id, parse(examSubmitSchema, body));
  }

  @Get(':id/clock')
  clock(@CurrentUser() p: AuthPrincipal, @Param('id') id: string) {
    return this.learn.clockOf(p, id);
  }
}

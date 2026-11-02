import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { RunsService } from './runs.service.js';
import { WalletService } from './wallet.service.js';

/** 017 S22 / S23 for the HV (REQ-2 … REQ-8); a GV gets the uniform 404 (AC-1.4, AC-13.3). */
@Roles('HV')
@Controller('game')
export class GameController {
  constructor(
    private readonly runs: RunsService,
    private readonly wallet: WalletService,
  ) {}

  @Get()
  home(@CurrentUser() p: AuthPrincipal) {
    return this.runs.home(p);
  }

  /** "Lịch sử xu" (AC-8.4, AC-8.5): the caller's own 100 newest transactions. */
  @Get('transactions')
  async transactions(@CurrentUser() p: AuthPrincipal) {
    return { items: await this.wallet.transactions(p.workspaceId, p.userId) };
  }

  /** "Chơi" / "Chế độ đơn giản" / "Chơi lại" (AC-4.1, AC-12.2, AC-7.10). */
  @Post('runs')
  start(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.runs.start(p, body);
  }

  /** Chế độ đơn giản: one answer, graded by the server (AC-12.2, AC-12.8, AC-12.9, AC-7.9). */
  @Post('runs/:runId/answers')
  @HttpCode(200)
  answer(@CurrentUser() p: AuthPrincipal, @Param('runId') runId: string, @Body() body: unknown) {
    return this.runs.answer(p, runId, body);
  }

  /** The device's outbox sends the result of a finished run (AC-6.3, AC-7.1, AC-7.6, AC-7.7, AC-7.11). */
  @Post('runs/:runId/result')
  @HttpCode(200)
  result(@CurrentUser() p: AuthPrincipal, @Param('runId') runId: string, @Body() body: unknown) {
    return this.runs.result(p, runId, body);
  }
}

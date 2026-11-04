import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { parse } from '../../common/validation/parse.js';
import { QuizService } from './quiz.service.js';

/** `?open=1` = S25 is being opened (an action of the open round, AC-11.8). */
const lobbyQuery = z.object({ open: z.enum(['0', '1']).optional() }).strict();

/** 018 S25 "AI là triệu phú" for the HV; a GV gets the uniform 404 (AC-1.5, AC-15.3). */
@Roles('HV')
@Controller('game/quiz')
export class QuizController {
  constructor(private readonly quiz: QuizService) {}

  /** Balance, levels, last level, figure and the open round (AC-3.1, AC-3.2, AC-11.4, AC-11.6). */
  @Get()
  lobby(@CurrentUser() p: AuthPrincipal, @Query() query: unknown) {
    return this.quiz.lobby(p, parse(lobbyQuery, query).open === '1');
  }

  /** S22 "Đang chơi dở" (AC-1.6). */
  @Get('status')
  status(@CurrentUser() p: AuthPrincipal) {
    return this.quiz.status(p);
  }

  /** "Xác nhận cược" (AC-4.3 – AC-4.7). */
  @Post('rounds')
  bet(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.quiz.bet(p, body);
  }

  /** "Câu tiếp" (AC-7.5). */
  @Post('rounds/:roundId/next')
  @HttpCode(200)
  next(@CurrentUser() p: AuthPrincipal, @Param('roundId') id: string, @Body() body: unknown) {
    return this.quiz.next(p, id, body);
  }

  /** Audio of a listening question checked on the device (AC-5.5). */
  @Post('rounds/:roundId/ready')
  @HttpCode(200)
  ready(@CurrentUser() p: AuthPrincipal, @Param('roundId') id: string, @Body() body: unknown) {
    return this.quiz.ready(p, id, body);
  }

  /** One answer, graded by the system (AC-7.2, AC-8.1 – AC-8.4). */
  @Post('rounds/:roundId/answers')
  @HttpCode(200)
  answer(@CurrentUser() p: AuthPrincipal, @Param('roundId') id: string, @Body() body: unknown) {
    return this.quiz.answer(p, id, body);
  }

  /** 50:50 (AC-9.1 – AC-9.3). */
  @Post('rounds/:roundId/fifty')
  @HttpCode(200)
  fifty(@CurrentUser() p: AuthPrincipal, @Param('roundId') id: string, @Body() body: unknown) {
    return this.quiz.fifty(p, id, body);
  }

  /** "Bỏ qua câu hỏi" (V26-43, AC-17.1 – AC-17.5). */
  @Post('rounds/:roundId/skip')
  @HttpCode(200)
  skip(@CurrentUser() p: AuthPrincipal, @Param('roundId') id: string, @Body() body: unknown) {
    return this.quiz.skip(p, id, body);
  }

  /** "Dừng chơi" confirmed (AC-11.2). */
  @Post('rounds/:roundId/quit')
  @HttpCode(200)
  quit(@CurrentUser() p: AuthPrincipal, @Param('roundId') id: string) {
    return this.quiz.quit(p, id);
  }
}

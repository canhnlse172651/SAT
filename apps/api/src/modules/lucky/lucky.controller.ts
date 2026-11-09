import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { LuckyService } from './lucky.service.js';

/** 021 S28 "Cửa hàng số may mắn" for the HV; a GV gets the uniform 404 (AC-1.4, AC-15.3). */
@Roles('HV')
@Controller('lucky')
export class LuckyController {
  constructor(private readonly lucky: LuckyService) {}

  /** Balance, open draw + tickets, latest result, unseen result box, rules flag. */
  @Get()
  state(@CurrentUser() p: AuthPrincipal) {
    return this.lucky.state(p);
  }

  /** "Xác nhận mua". */
  @Post('tickets')
  @HttpCode(201)
  buy(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.lucky.buy(p, body);
  }

  /** "Lịch sử quay số". */
  @Get('history')
  history(@CurrentUser() p: AuthPrincipal) {
    return this.lucky.history(p);
  }

  @Post('results/:day/seen')
  @HttpCode(204)
  seen(@CurrentUser() p: AuthPrincipal, @Param('day') day: string) {
    return this.lucky.seen(p, day);
  }

  @Post('rules-seen')
  @HttpCode(204)
  rulesSeen(@CurrentUser() p: AuthPrincipal) {
    return this.lucky.rulesSeen(p);
  }
}

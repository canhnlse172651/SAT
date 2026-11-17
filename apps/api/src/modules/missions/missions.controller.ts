import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { MissionsService } from './missions.service.js';

/** 023 Nhiệm vụ hằng ngày for the HV; a GV gets the uniform 404 (AC-1.3, AC-14.3), no session the 401 (AC-1.4). */
@Roles('HV')
@Controller('missions')
export class MissionsController {
  constructor(private readonly missions: MissionsService) {}

  /** The day's 3 missions, the bonus row and the box / panel flags (picked on first need, AC-2.2). */
  @Get('today')
  today(@CurrentUser() p: AuthPrincipal) {
    return this.missions.today(p);
  }

  /** Place arrivals (bridge / gazebo) and Store selections reported by the device (§7 #1 – #3). */
  @Post('events')
  @HttpCode(204)
  event(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.missions.event(p, body);
  }

  /** "Nhận thưởng" of a mission or of "Hoàn thành cả 3 nhiệm vụ". */
  @Post('claims')
  @HttpCode(200)
  claim(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.missions.claim(p, body);
  }

  /** The daily box closed / the panel opened today. */
  @Post('seen')
  @HttpCode(204)
  seen(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.missions.seen(p, body);
  }
}

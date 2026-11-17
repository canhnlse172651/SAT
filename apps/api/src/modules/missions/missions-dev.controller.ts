import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { MissionsService } from './missions.service.js';

/**
 * Dev / test only (registered with `devHelpers`, never in production — plan "Dev / test only"): QA presets today's
 * 3 missions, their progress and the box / panel flags of the signed-in HV, so every mission's cases are repeatable.
 */
@Roles('HV')
@Controller('dev/missions')
export class MissionsDevController {
  constructor(private readonly missions: MissionsService) {}

  @Post()
  @HttpCode(200)
  preset(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.missions.devPreset(p, body);
  }
}

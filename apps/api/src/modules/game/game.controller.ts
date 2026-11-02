import { Controller, Get } from '@nestjs/common';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { RunsService } from './runs.service.js';

/** 017 S22 / S23 for the HV (REQ-2 … REQ-8); a GV gets the uniform 404 (AC-1.4, AC-13.3). */
@Roles('HV')
@Controller('game')
export class GameController {
  constructor(private readonly runs: RunsService) {}

  @Get()
  home(@CurrentUser() p: AuthPrincipal) {
    return this.runs.home(p);
  }
}

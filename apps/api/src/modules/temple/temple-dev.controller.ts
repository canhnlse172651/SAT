import { Body, Controller, Delete, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { parse } from '../../common/validation/parse.js';
import { TempleHub } from './temple-hub.js';

const botsBody = z.object({
  count: z.number().int().min(1).max(50),
  seated: z.number().int().min(0).max(24).default(0),
});

/** Dev / test only (registered with `devHelpers`): bot HVs in the caller's temple for QA of AC-6.6, AC-6.7, AC-11.1. */
@Roles('HV')
@Controller('dev/temple')
export class TempleDevController {
  constructor(private readonly hub: TempleHub) {}

  @Post('bots')
  @HttpCode(200)
  bots(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(botsBody, body);
    return { ids: this.hub.addBots(p.workspaceId, b.count, Math.min(b.seated, b.count)) };
  }

  @Delete('bots')
  @HttpCode(200)
  removeBots(@CurrentUser() p: AuthPrincipal) {
    return { removed: this.hub.removeBots(p.workspaceId) };
  }

  /** Closes the caller's live stream as a broken network would (AC-11.4). */
  @Post('drop')
  @HttpCode(200)
  drop(@CurrentUser() p: AuthPrincipal) {
    return { dropped: this.hub.drop(p.workspaceId, p.userId) };
  }
}

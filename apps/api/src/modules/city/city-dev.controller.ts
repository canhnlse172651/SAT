import { Body, Controller, Delete, HttpCode, Post } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { type Model, Types } from 'mongoose';
import { z } from 'zod';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { CityHub } from './city-hub.js';
import { CITY_RULES_MODEL, type CityRulesDoc } from './city.model.js';

const botsBody = z.strictObject({
  count: z.number().int().min(1).max(200),
  wander: z.boolean().default(true),
  reply: z.boolean().default(false),
});

/**
 * Dev / test only (registered when `devHelpers`): QA helpers for 020 — virtual HVs ("Học viên thử {n}") in the caller's
 * city that walk around and, with `reply`, accept invitations and answer private messages after 1 s; reset of the
 * caller's "Quy tắc trò chuyện" acknowledgement (AC-8.1), a dropped stream (network loss, REQ-9).
 */
@Roles('HV')
@Controller('dev/city')
export class CityDevController {
  constructor(
    private readonly hub: CityHub,
    @InjectModel(CITY_RULES_MODEL) private readonly rules: Model<CityRulesDoc>,
  ) {}

  @Post('bots')
  @HttpCode(200)
  bots(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(botsBody, body);
    return { ids: this.hub.addBots(p.workspaceId, b.count, b.wander, b.reply) };
  }

  @Delete('bots')
  @HttpCode(200)
  removeBots(@CurrentUser() p: AuthPrincipal) {
    return { removed: this.hub.removeBots(p.workspaceId) };
  }

  /** Simulates a broken network for the caller: its stream closes, the player stays for the grace (AC-9.1 – AC-9.5). */
  @Post('drop')
  @HttpCode(200)
  drop(@CurrentUser() p: AuthPrincipal) {
    return { dropped: this.hub.drop(p.workspaceId, p.userId) };
  }

  @Post('rules/reset')
  @HttpCode(204)
  async resetRules(@CurrentUser() p: AuthPrincipal) {
    await scoped(this.rules, p.workspaceId).deleteMany({ userId: new Types.ObjectId(p.userId) });
  }
}

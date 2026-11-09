import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { LUCKY_RULES, luckyNumberSchema } from '@sat/shared';
import { type Model, Types } from 'mongoose';
import { z } from 'zod';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser } from '../../common/auth/decorators.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { parse } from '../../common/validation/parse.js';
import { WalletService } from '../game/wallet.service.js';
import { LuckyDraws } from './lucky-draws.js';
import {
  LUCKY_PLAYER_MODEL,
  LUCKY_RESULT_MODEL,
  type LuckyPlayerDoc,
  type LuckyResultDoc,
} from './lucky.model.js';

const presetBody = z.strictObject({
  numbers: z
    .array(luckyNumberSchema)
    .length(LUCKY_RULES.winners)
    .refine((l) => new Set(l).size === l.length, 'duplicate numbers'),
});
const pauseBody = z.strictObject({ paused: z.boolean() });
const dataQuery = z.strictObject({ userId: z.string() });

/**
 * Dev / test only (registered with `devHelpers`, never in production — plan "Dev / test only"): QA presets the next draw
 * of the caller's workspace, simulates the system being down, runs a pass now and checks a deleted HV's data is gone.
 */
@Controller('dev/lucky')
export class LuckyDevController {
  constructor(
    private readonly job: LuckyDraws,
    private readonly wallet: WalletService,
    @InjectModel(LUCKY_RESULT_MODEL) private readonly results: Model<LuckyResultDoc>,
    @InjectModel(LUCKY_PLAYER_MODEL) private readonly players: Model<LuckyPlayerDoc>,
  ) {}

  /** The winners of the draw open now in the caller's workspace. */
  @Post('preset')
  @HttpCode(200)
  preset(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return { day: this.job.presetNext(p.workspaceId, parse(presetBody, body).numbers) };
  }

  @Post('pause')
  @HttpCode(200)
  pause(@Body() body: unknown) {
    this.job.paused = parse(pauseBody, body).paused;
    return { paused: this.job.paused };
  }

  /** One pass now, also while paused (the system "comes back" for that pass). */
  @Post('sweep')
  @HttpCode(204)
  async sweep() {
    await this.job.sweep({ force: true });
  }

  @Get('data')
  async data(@CurrentUser() p: AuthPrincipal, @Query() query: unknown) {
    const { userId } = parse(dataQuery, query);
    if (!Types.ObjectId.isValid(userId)) throw notFound();
    const uid = new Types.ObjectId(userId);
    return {
      openTickets: (await this.wallet.luckyRowsOf(p.workspaceId, userId)).reduce(
        (n, r) => n + r.numbers.length,
        0,
      ),
      results: await scoped(this.results, p.workspaceId).count({ userId: uid }),
      players: await scoped(this.players, p.workspaceId).count({ userId: uid }),
    };
  }
}

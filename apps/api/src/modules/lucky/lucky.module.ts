import { type DynamicModule, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LuckyDevController } from './lucky-dev.controller.js';
import { LuckyDraws } from './lucky-draws.js';
import { LuckyController } from './lucky.controller.js';
import {
  LUCKY_DRAW_MODEL,
  LUCKY_META_MODEL,
  luckyDrawSchema,
  luckyMetaSchema,
} from './lucky.model.js';
import { LuckyService } from './lucky.service.js';

export interface LuckyModuleOptions {
  /** Dev / test: `/api/dev/lucky/*` (preset the next draw, pause, run a pass, check a deleted HV's data). */
  devHelpers: boolean;
}

/**
 * Module 021 — Cửa hàng số may mắn (S28): HTTP `/api/lucky` and the daily draw job. The per-HV collections
 * (`lucky_results`, `lucky_players`) are registered by the global `GameWalletModule` so `GamePurge` deletes them with the
 * HV; open tickets live in the 017 wallet.
 */
@Module({})
export class LuckyModule {
  static forRoot(options: LuckyModuleOptions): DynamicModule {
    return {
      module: LuckyModule,
      imports: [
        MongooseModule.forFeature([
          { name: LUCKY_DRAW_MODEL, schema: luckyDrawSchema },
          { name: LUCKY_META_MODEL, schema: luckyMetaSchema },
        ]),
      ],
      controllers: [LuckyController, ...(options.devHelpers ? [LuckyDevController] : [])],
      providers: [LuckyService, LuckyDraws],
    };
  }
}

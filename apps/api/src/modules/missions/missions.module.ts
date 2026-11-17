import { type DynamicModule, Module } from '@nestjs/common';
import { DevVocabulary, EmptyVocabulary } from '../game/vocabulary.port.js';
import { MissionsDevController } from './missions-dev.controller.js';
import { MissionsController } from './missions.controller.js';
import { MISSION_VOCABULARY, MissionsService } from './missions.service.js';

export interface MissionsModuleOptions {
  /** Dev / test: `POST /api/dev/missions` and the `dev_self_study_vocab` stand-in for 016 (as 017). */
  devHelpers: boolean;
}

/**
 * Module 023 — Nhiệm vụ hằng ngày: HTTP `/api/missions` and `MissionsService.record()`, which 017 runs, 018 answers and
 * 022 completions call. Global and importing no feature module (only the global 017 wallet), so the activity modules
 * can inject it without a cycle. `daily_missions` is registered by the global `GameWalletModule` so `GamePurge` deletes
 * it with the HV (AC-14.5), as 021 / 022 do.
 */
@Module({})
export class MissionsModule {
  static forRoot(options: MissionsModuleOptions): DynamicModule {
    return {
      module: MissionsModule,
      global: true,
      controllers: [MissionsController, ...(options.devHelpers ? [MissionsDevController] : [])],
      providers: [
        MissionsService,
        options.devHelpers
          ? { provide: MISSION_VOCABULARY, useClass: DevVocabulary }
          : { provide: MISSION_VOCABULARY, useClass: EmptyVocabulary },
      ],
      exports: [MissionsService],
    };
  }
}

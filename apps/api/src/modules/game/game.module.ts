import { type DynamicModule, Module } from '@nestjs/common';
import { GameDevController } from './game-dev.controller.js';
import { GameController } from './game.controller.js';
import { PricesService } from './prices.service.js';
import { QuizController } from './quiz.controller.js';
import { QuizService } from './quiz.service.js';
import { RunsService } from './runs.service.js';
import { PricesController } from './prices.controller.js';
import { StoreController } from './store.controller.js';
import { StoreService } from './store.service.js';
import { DevVocabulary, EmptyVocabulary, SELF_STUDY_VOCABULARY } from './vocabulary.port.js';

export interface GameModuleOptions {
  /** Dev / test: the `dev_self_study_vocab` stand-in for 016 and the `/api/dev/game/*` QA helpers. */
  devHelpers: boolean;
}

/**
 * Module 017 — Trò chơi, xu & Cửa hàng (S22 – S24, T28) and module 018 — AI là triệu phú (S25, `quiz.*`: it bets the
 * same wallet and reads the same vocabulary binding). The wallet and ledger live in the global `GameWalletModule`;
 * this module holds the game's HTTP surface and the vocabulary source (016's binding replaces it once 016 exists).
 */
@Module({})
export class GameModule {
  static forRoot(options: GameModuleOptions): DynamicModule {
    return {
      module: GameModule,
      controllers: [
        GameController,
        StoreController,
        PricesController,
        QuizController,
        ...(options.devHelpers ? [GameDevController] : []),
      ],
      providers: [
        RunsService,
        PricesService,
        StoreService,
        QuizService,
        ...(options.devHelpers
          ? [DevVocabulary, { provide: SELF_STUDY_VOCABULARY, useExisting: DevVocabulary }]
          : [{ provide: SELF_STUDY_VOCABULARY, useClass: EmptyVocabulary }]),
      ],
      exports: [SELF_STUDY_VOCABULARY],
    };
  }
}

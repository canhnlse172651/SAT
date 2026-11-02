import { type DynamicModule, Module } from '@nestjs/common';
import { DevVocabulary, EmptyVocabulary, SELF_STUDY_VOCABULARY } from './vocabulary.port.js';

export interface GameModuleOptions {
  /** Dev / test: the `dev_self_study_vocab` stand-in for 016 and the `/api/dev/game/*` QA helpers. */
  devHelpers: boolean;
}

/**
 * Module 017 — Trò chơi, xu & Cửa hàng (S22 – S24, T28). The wallet and ledger live in the global `GameWalletModule`;
 * this module holds the game's HTTP surface and the vocabulary source (016's binding replaces it once 016 exists).
 */
@Module({})
export class GameModule {
  static forRoot(options: GameModuleOptions): DynamicModule {
    return {
      module: GameModule,
      controllers: [],
      providers: [
        {
          provide: SELF_STUDY_VOCABULARY,
          useClass: options.devHelpers ? DevVocabulary : EmptyVocabulary,
        },
      ],
      exports: [SELF_STUDY_VOCABULARY],
    };
  }
}

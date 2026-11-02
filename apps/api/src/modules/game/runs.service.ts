import { Inject, Injectable } from '@nestjs/common';
import { GAME_RULES, type GameHome, HSK_BANDS } from '@sat/shared';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { FiguresReader } from '../profile/figures.module.js';
import { SELF_STUDY_VOCABULARY, type SelfStudyVocabulary } from './vocabulary.port.js';
import { WalletService, levelOf } from './wallet.service.js';

/**
 * 017 runs (REQ-2 … REQ-7): S22's data, run start and run result. Every number comes from the session's own HV
 * (AC-13.1, AC-13.5); runs and wallets are read through `scoped()` + `userId`.
 */
@Injectable()
export class RunsService {
  constructor(
    private readonly wallet: WalletService,
    private readonly figures: FiguresReader,
    @Inject(SELF_STUDY_VOCABULARY) private readonly vocabulary: SelfStudyVocabulary,
  ) {}

  /** S22 (AC-2.1, AC-2.2, AC-2.5, AC-7.4, AC-8.1, AC-8.2): wallet summary, the 7 levels, the HV's own figure. */
  async home(p: AuthPrincipal): Promise<GameHome> {
    const [summary, doc, counts, codes] = await Promise.all([
      this.wallet.summary(p.workspaceId, p.userId),
      this.wallet.ensure(p.workspaceId, p.userId),
      this.vocabulary.publishedCounts(p.workspaceId),
      this.figures.codes(p.workspaceId, [p.userId]),
    ]);
    return {
      wallet: summary,
      levels: HSK_BANDS.map((level) => {
        const published = counts.get(level) ?? 0;
        return { level, published, playable: published >= GAME_RULES.minWordsPerLevel };
      }),
      lastLevel: levelOf(doc.lastLevel),
      figure: codes.get(p.userId) ?? null,
    };
  }
}

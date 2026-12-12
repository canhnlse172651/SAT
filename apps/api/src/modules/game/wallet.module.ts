import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  COIN_TRANSACTION_MODEL,
  GAME_WALLET_MODEL,
  coinTransactionSchema,
  gameWalletSchema,
} from './wallet.model.js';
import { GamePurge } from './game-purge.js';
import { STORE_PRICE_MODEL, storePriceSchema } from './prices.model.js';
import { GAME_RUN_MODEL, gameRunSchema } from './runs.model.js';
import { QUIZ_ROUND_MODEL, quizRoundSchema } from './quiz.model.js';
import { OwnedItems } from './owned-items.js';
import {
  LUCKY_PLAYER_MODEL,
  LUCKY_RESULT_MODEL,
  luckyPlayerSchema,
  luckyResultSchema,
} from '../lucky/lucky.model.js';
import {
  CONVERSATION_PROGRESS_MODEL,
  conversationProgressSchema,
} from '../conversation/conversation.model.js';
import {
  CONVERSATION_STORY_MODEL,
  conversationStorySchema,
} from '../conversation/conversation-story.model.js';
import { DAILY_MISSION_MODEL, dailyMissionSchema } from '../missions/missions.model.js';
import {
  TEMPLE_PRAYER_DAY_MODEL,
  TEMPLE_PRAYER_MODEL,
  templePrayerDaySchema,
  templePrayerSchema,
} from '../temple/temple.model.js';
import { WalletService } from './wallet.service.js';

/** 017 wallet and ledger, shared with 011 (ownership), 003 (purge), 018, 021, 023 and 024. Imports no feature module. */
@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GAME_WALLET_MODEL, schema: gameWalletSchema },
      { name: COIN_TRANSACTION_MODEL, schema: coinTransactionSchema },
      { name: GAME_RUN_MODEL, schema: gameRunSchema },
      { name: STORE_PRICE_MODEL, schema: storePriceSchema },
      { name: QUIZ_ROUND_MODEL, schema: quizRoundSchema },
      // 021: per-HV lucky data lives with the wallet so GamePurge removes it with the HV (AC-15.5)
      { name: LUCKY_RESULT_MODEL, schema: luckyResultSchema },
      { name: LUCKY_PLAYER_MODEL, schema: luckyPlayerSchema },
      // 022: an HV's conversation progress goes with the HV too (AC-12.4)
      { name: CONVERSATION_PROGRESS_MODEL, schema: conversationProgressSchema },
      // 022 V26-55: the restaurant story progress too
      { name: CONVERSATION_STORY_MODEL, schema: conversationStorySchema },
      // 023: the HV's daily missions too (AC-14.5)
      { name: DAILY_MISSION_MODEL, schema: dailyMissionSchema },
      // 024: an HV's prayers go with the HV (AC-14.6)
      { name: TEMPLE_PRAYER_MODEL, schema: templePrayerSchema },
      { name: TEMPLE_PRAYER_DAY_MODEL, schema: templePrayerDaySchema },
    ]),
  ],
  providers: [WalletService, OwnedItems, GamePurge],
  exports: [WalletService, OwnedItems, GamePurge, MongooseModule],
})
export class GameWalletModule {}

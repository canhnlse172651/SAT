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
import { WalletService } from './wallet.service.js';

/** 017 wallet and ledger, shared with 011 (ownership) and 003 (purge). Imports no feature module. */
@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GAME_WALLET_MODEL, schema: gameWalletSchema },
      { name: COIN_TRANSACTION_MODEL, schema: coinTransactionSchema },
      { name: GAME_RUN_MODEL, schema: gameRunSchema },
      { name: STORE_PRICE_MODEL, schema: storePriceSchema },
      { name: QUIZ_ROUND_MODEL, schema: quizRoundSchema },
    ]),
  ],
  providers: [WalletService, OwnedItems, GamePurge],
  exports: [WalletService, OwnedItems, GamePurge, MongooseModule],
})
export class GameWalletModule {}

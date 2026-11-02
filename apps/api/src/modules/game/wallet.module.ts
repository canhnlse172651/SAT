import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  COIN_TRANSACTION_MODEL,
  GAME_WALLET_MODEL,
  coinTransactionSchema,
  gameWalletSchema,
} from './wallet.model.js';
import { GamePurge } from './game-purge.js';
import { OwnedItems } from './owned-items.js';
import { WalletService } from './wallet.service.js';

/** 017 wallet and ledger, shared with 011 (ownership) and 003 (purge). Imports no feature module. */
@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GAME_WALLET_MODEL, schema: gameWalletSchema },
      { name: COIN_TRANSACTION_MODEL, schema: coinTransactionSchema },
    ]),
  ],
  providers: [WalletService, OwnedItems, GamePurge],
  exports: [WalletService, OwnedItems, GamePurge, MongooseModule],
})
export class GameWalletModule {}

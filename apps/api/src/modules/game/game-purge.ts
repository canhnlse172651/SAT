import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { type Model, Types } from 'mongoose';
import { scoped } from '../../common/tenancy/scoped.js';
import { GAME_RUN_MODEL, type GameRunDoc } from './runs.model.js';
import {
  COIN_TRANSACTION_MODEL,
  type CoinTransactionDoc,
  GAME_WALLET_MODEL,
  type GameWalletDoc,
} from './wallet.model.js';

/** 017 AC-11.5: a deleted HV's wallet (with owned items), ledger and runs go at once (called by 003's `onStudentDeleted`). */
@Injectable()
export class GamePurge {
  private readonly log = new Logger('game-purge');

  constructor(
    @InjectModel(GAME_WALLET_MODEL) private readonly wallets: Model<GameWalletDoc>,
    @InjectModel(COIN_TRANSACTION_MODEL) private readonly ledger: Model<CoinTransactionDoc>,
    @InjectModel(GAME_RUN_MODEL) private readonly runs: Model<GameRunDoc>,
  ) {}

  /** Idempotent. */
  async purge(workspaceId: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(workspaceId)) return;
    const uid = new Types.ObjectId(userId);
    await scoped(this.wallets, workspaceId).deleteMany({ userId: uid });
    await scoped(this.ledger, workspaceId).deleteMany({ userId: uid });
    await scoped(this.runs, workspaceId).deleteMany({ userId: uid });
    this.log.log({ action: 'game.purge', result: 'ok' });
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { type Connection, type Model, Types } from 'mongoose';
import { scoped } from '../../common/tenancy/scoped.js';
import {
  COIN_TRANSACTION_MODEL,
  type CoinTransactionDoc,
  GAME_WALLET_MODEL,
  type GameWalletDoc,
} from './wallet.model.js';

/** data-model §4: collection of the runs; its Mongoose model arrives with the run tasks, the purge only needs the name. */
const GAME_RUNS_COLLECTION = 'game_runs';

/** 017 AC-11.5: a deleted HV's wallet (with owned items), ledger and runs go at once (called by 003's `onStudentDeleted`). */
@Injectable()
export class GamePurge {
  private readonly log = new Logger('game-purge');

  constructor(
    @InjectModel(GAME_WALLET_MODEL) private readonly wallets: Model<GameWalletDoc>,
    @InjectModel(COIN_TRANSACTION_MODEL) private readonly ledger: Model<CoinTransactionDoc>,
    @InjectConnection() private readonly connection: Connection,
  ) {}

  /** Idempotent. */
  async purge(workspaceId: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(workspaceId)) return;
    const uid = new Types.ObjectId(userId);
    await scoped(this.wallets, workspaceId).deleteMany({ userId: uid });
    await scoped(this.ledger, workspaceId).deleteMany({ userId: uid });
    await this.connection
      .collection(GAME_RUNS_COLLECTION)
      .deleteMany({ workspaceId: new Types.ObjectId(workspaceId), userId: uid });
    this.log.log({ action: 'game.purge', result: 'ok' });
  }
}

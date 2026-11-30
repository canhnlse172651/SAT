import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { type Model, Types } from 'mongoose';
import { scoped } from '../../common/tenancy/scoped.js';
import {
  LUCKY_PLAYER_MODEL,
  LUCKY_RESULT_MODEL,
  type LuckyPlayerDoc,
  type LuckyResultDoc,
} from '../lucky/lucky.model.js';
import {
  CONVERSATION_PROGRESS_MODEL,
  type ConversationProgressDoc,
} from '../conversation/conversation.model.js';
import {
  CONVERSATION_STORY_MODEL,
  type ConversationStoryDoc,
} from '../conversation/conversation-story.model.js';
import { DAILY_MISSION_MODEL, type DailyMissionDoc } from '../missions/missions.model.js';
import {
  TEMPLE_PRAYER_DAY_MODEL,
  TEMPLE_PRAYER_MODEL,
  type TemplePrayerDayDoc,
  type TemplePrayerDoc,
} from '../temple/temple.model.js';
import { QUIZ_ROUND_MODEL, type QuizRoundDoc } from './quiz.model.js';
import { GAME_RUN_MODEL, type GameRunDoc } from './runs.model.js';
import {
  COIN_TRANSACTION_MODEL,
  type CoinTransactionDoc,
  GAME_WALLET_MODEL,
  type GameWalletDoc,
} from './wallet.model.js';

/**
 * 017 AC-11.5, 018 AC-15.5, 021 AC-15.5: a deleted HV's wallet (with owned items and open lucky tickets), ledger, runs,
 * "AI là triệu phú" rounds, lucky results, 022 conversation / story progress and 023 daily missions go at once
 * (called by 003's `onStudentDeleted`); 024 prayers too (AC-14.6; offerings are wallet rows).
 */
@Injectable()
export class GamePurge {
  private readonly log = new Logger('game-purge');

  constructor(
    @InjectModel(GAME_WALLET_MODEL) private readonly wallets: Model<GameWalletDoc>,
    @InjectModel(COIN_TRANSACTION_MODEL) private readonly ledger: Model<CoinTransactionDoc>,
    @InjectModel(GAME_RUN_MODEL) private readonly runs: Model<GameRunDoc>,
    @InjectModel(QUIZ_ROUND_MODEL) private readonly rounds: Model<QuizRoundDoc>,
    @InjectModel(LUCKY_RESULT_MODEL) private readonly luckyResults: Model<LuckyResultDoc>,
    @InjectModel(LUCKY_PLAYER_MODEL) private readonly luckyPlayers: Model<LuckyPlayerDoc>,
    @InjectModel(CONVERSATION_PROGRESS_MODEL)
    private readonly conversation: Model<ConversationProgressDoc>,
    @InjectModel(CONVERSATION_STORY_MODEL)
    private readonly conversationStory: Model<ConversationStoryDoc>,
    @InjectModel(DAILY_MISSION_MODEL) private readonly missions: Model<DailyMissionDoc>,
    @InjectModel(TEMPLE_PRAYER_MODEL) private readonly prayers: Model<TemplePrayerDoc>,
    @InjectModel(TEMPLE_PRAYER_DAY_MODEL) private readonly prayerDays: Model<TemplePrayerDayDoc>,
  ) {}

  /** Idempotent. */
  async purge(workspaceId: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(workspaceId)) return;
    const uid = new Types.ObjectId(userId);
    await scoped(this.wallets, workspaceId).deleteMany({ userId: uid });
    await scoped(this.ledger, workspaceId).deleteMany({ userId: uid });
    await scoped(this.runs, workspaceId).deleteMany({ userId: uid });
    await scoped(this.rounds, workspaceId).deleteMany({ userId: uid });
    await scoped(this.luckyResults, workspaceId).deleteMany({ userId: uid });
    await scoped(this.luckyPlayers, workspaceId).deleteMany({ userId: uid });
    await scoped(this.conversation, workspaceId).deleteMany({ userId: uid });
    await scoped(this.conversationStory, workspaceId).deleteMany({ userId: uid });
    await scoped(this.missions, workspaceId).deleteMany({ userId: uid });
    await scoped(this.prayers, workspaceId).deleteMany({ userId: uid });
    await scoped(this.prayerDays, workspaceId).deleteMany({ userId: uid });
    this.log.log({ action: 'game.purge', result: 'ok' });
  }
}

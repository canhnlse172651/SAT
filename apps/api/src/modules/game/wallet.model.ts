import type { CoinTxKind } from '@sat/shared';
import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  versionField,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const GAME_WALLET_MODEL = 'GameWallet';
export const COIN_TRANSACTION_MODEL = 'CoinTransaction';

export interface DayEarned {
  day: string;
  earned: number;
}
export interface OwnedRow {
  itemId: string;
  source: 'purchase' | 'conversion';
  at: Date;
  price: number | null;
  requestId: string | null;
}
export interface OpenRunRow {
  runId: string;
  startedAt: Date;
}
export interface RecentRow {
  runId: string;
  credited: number;
  capped: boolean;
  newRecord: boolean;
}
export interface QuizOpenRow {
  roundId: string;
  requestId: string;
  bet: number;
}
/** 021: the tickets of one draw not settled yet (AC-7.3). */
export interface LuckyRowDoc {
  day: string;
  numbers: number[];
  requests: string[];
}
export interface MissionClaimRow {
  id: string;
  day: string;
}
export interface QuizBetRow {
  requestId: string;
  roundId: string;
}
/** Ledger row waiting in the wallet's outbox (`id` becomes the `coin_transactions` `_id`). */
export interface PendingRow {
  id: string;
  at: Date;
  kind: CoinTxKind;
  amount: number;
  balanceAfter: number;
  runId: string | null;
  itemId: string | null;
}

/** 017 data-model §2: one wallet per HV, created lazily at balance 0 (AC-8.1); ADR-0009 single-document CAS. */
export interface GameWalletDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  balance: number;
  days: DayEarned[];
  best: number | null;
  lastLevel: string | null;
  owned: OwnedRow[];
  startTimes: Date[];
  openRuns: OpenRunRow[];
  recent: RecentRow[];
  pending: PendingRow[];
  /** 018: the open "AI là triệu phú" round (at most one) and the recent bet requests (replays, AC-4.6). */
  quiz: QuizOpenRow | null;
  quizBets: QuizBetRow[];
  /** 021: the HV's tickets per draw day until the draw settles them. */
  lucky: LuckyRowDoc[];
  /** 023: claim ids of mission rewards of today and yesterday (a resent claim is a replay, AC-10.1). */
  missionClaims: MissionClaimRow[];
  /** 024: total xu offered at the temple (private, AC-9.1) and the latest offering request ids (replays, AC-10.2). */
  offered: number;
  offerings: string[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const sub = { _id: false, id: false } as const;
/**
 * Ledger kinds: 017 runs and purchases, 018 bets and wins, 021 lucky numbers bought and won, 023 mission rewards, 024
 * temple offerings.
 */
const TX_KINDS: CoinTxKind[] = [
  'run3d',
  // a "Chế độ đơn giản" run credited before V26-96 (read only)
  'simple',
  'purchase',
  'quizBet',
  'quizWin',
  'luckyBuy',
  'luckyWin',
  'mission',
  'missionBonus',
  'offering',
];

const daySchema = new Schema<DayEarned>(
  { day: { type: String, required: true }, earned: { type: Number, required: true, min: 0 } },
  sub,
);
const ownedSchema = new Schema<OwnedRow>(
  {
    itemId: { type: String, required: true },
    source: { type: String, enum: ['purchase', 'conversion'], required: true },
    at: { type: Date, required: true },
    price: { type: Number, default: null },
    requestId: { type: String, default: null },
  },
  sub,
);
const openRunSchema = new Schema<OpenRunRow>(
  { runId: { type: String, required: true }, startedAt: { type: Date, required: true } },
  sub,
);
const recentSchema = new Schema<RecentRow>(
  {
    runId: { type: String, required: true },
    credited: { type: Number, required: true },
    capped: { type: Boolean, required: true },
    newRecord: { type: Boolean, required: true },
  },
  sub,
);
const pendingSchema = new Schema<PendingRow>(
  {
    id: { type: String, required: true },
    at: { type: Date, required: true },
    kind: { type: String, enum: TX_KINDS, required: true },
    amount: { type: Number, required: true },
    balanceAfter: { type: Number, required: true, min: 0 },
    runId: { type: String, default: null },
    itemId: { type: String, default: null },
  },
  sub,
);
const quizOpenSchema = new Schema<QuizOpenRow>(
  {
    roundId: { type: String, required: true },
    requestId: { type: String, required: true },
    bet: { type: Number, required: true, min: 1 },
  },
  sub,
);
const luckyRowSchema = new Schema<LuckyRowDoc>(
  {
    day: { type: String, required: true },
    numbers: { type: [Number], default: [] },
    requests: { type: [String], default: [] },
  },
  sub,
);
const missionClaimSchema = new Schema<MissionClaimRow>(
  { id: { type: String, required: true }, day: { type: String, required: true } },
  sub,
);
const quizBetSchema = new Schema<QuizBetRow>(
  { roundId: { type: String, required: true }, requestId: { type: String, required: true } },
  sub,
);

export const gameWalletSchema = new Schema<GameWalletDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    balance: { type: Number, required: true, default: 0, min: 0 },
    days: { type: [daySchema], default: [] },
    best: { type: Number, default: null },
    lastLevel: { type: String, default: null },
    owned: { type: [ownedSchema], default: [] },
    startTimes: { type: [Date], default: [] },
    openRuns: { type: [openRunSchema], default: [] },
    recent: { type: [recentSchema], default: [] },
    pending: { type: [pendingSchema], default: [] },
    quiz: { type: quizOpenSchema, default: null },
    quizBets: { type: [quizBetSchema], default: [] },
    lucky: { type: [luckyRowSchema], default: [] },
    missionClaims: { type: [missionClaimSchema], default: [] },
    offered: { type: Number, default: 0, min: 0 },
    offerings: { type: [String], default: [] },
    version: versionField,
  },
  { ...baseSchemaOptions, collection: 'game_wallets' },
);
workspaceIndex(gameWalletSchema, { userId: 1 }, { unique: true });
// 021: the draw job finds the wallets holding tickets of a draw day (in a workspace, or across them for late rows)
workspaceIndex(gameWalletSchema, { 'lucky.day': 1 });
gameWalletSchema.index({ 'lucky.day': 1 });

/**
 * Append-only ledger. `_id` is a deterministic STRING: the run id for a run credit, `purchase:<requestId>` for a
 * purchase (the ids `applyRunCredit` / `applyPurchase` put in `pending`), so copying the outbox twice is a
 * duplicate-key no-op.
 */
export interface CoinTransactionDoc {
  _id: string;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  at: Date;
  kind: CoinTxKind;
  amount: number;
  balanceAfter: number;
  runId: string | null;
  itemId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export const coinTransactionSchema = new Schema<CoinTransactionDoc>(
  {
    _id: { type: String, required: true },
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    at: { type: Date, required: true },
    kind: { type: String, enum: TX_KINDS, required: true },
    amount: { type: Number, required: true },
    balanceAfter: { type: Number, required: true, min: 0 },
    runId: { type: String, default: null },
    itemId: { type: String, default: null },
  },
  { ...baseSchemaOptions, collection: 'coin_transactions' },
);
workspaceIndex(coinTransactionSchema, { userId: 1, at: -1, _id: -1 });

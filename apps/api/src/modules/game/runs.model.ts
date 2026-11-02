import type { GameMode } from '@sat/shared';
import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';
import type { StoredQuestion } from './deck.js';

export const GAME_RUN_MODEL = 'GameRun';

export type RunStatus = 'active' | 'settling' | 'ended' | 'rejected' | 'abandoned';

/** A simple-mode answer as received and graded by the server (AC-12.8, AC-7.9). */
export interface StoredAnswer {
  i: number;
  choice: number;
  variant: 'listen' | 'meaning' | null;
  answerId: string;
  receivedAt: Date;
  correct: boolean;
  tooFast: boolean;
}

/** The accepted result, fixed when the run moves to `settling` (data-model §2). */
export interface AcceptedResult {
  submissionId: string;
  receivedAt: Date;
  endedAt: Date;
  day: string;
  activeMs: number;
  distance: number | null;
  coins: number;
  answers: { i: number; choice: number; variant: 'listen' | 'meaning' | null }[];
  correct: number;
  asked: number;
  raw: number;
}

export interface RunCredit {
  raw: number;
  credited: number;
  capped: boolean;
  newRecord: boolean;
}

/** `game_runs` — one run of S23 (017 REQ-3 … REQ-7, data-model §2). */
export interface GameRunDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  mode: GameMode;
  /** `String(band)`: '1' … '6', '7-9'. */
  level: string;
  seed: number;
  sound: boolean;
  startedAt: Date;
  status: RunStatus;
  questions: StoredQuestion[];
  answers: StoredAnswer[];
  result: AcceptedResult | null;
  credit: RunCredit | null;
  rejectReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const option = new Schema({ hanzi: String, pinyin: String }, { _id: false });
const question = new Schema(
  {
    i: Number,
    wordId: String,
    type: String,
    options: [option],
    correct: Number,
    word: { hanzi: String, pinyin: String, meaning: String, audioUrl: String },
  },
  { _id: false },
);
const answer = new Schema(
  {
    i: Number,
    choice: Number,
    variant: { type: String, default: null },
    answerId: String,
    receivedAt: Date,
    correct: Boolean,
    tooFast: Boolean,
  },
  { _id: false },
);

export const gameRunSchema = new Schema<GameRunDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    mode: { type: String, enum: ['3d', 'simple'], required: true },
    level: { type: String, required: true },
    seed: { type: Number, required: true },
    sound: { type: Boolean, required: true },
    startedAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['active', 'settling', 'ended', 'rejected', 'abandoned'],
      default: 'active',
    },
    questions: { type: [question], default: [] },
    answers: { type: [answer], default: [] },
    result: { type: Schema.Types.Mixed, default: null },
    credit: { type: Schema.Types.Mixed, default: null },
    rejectReason: { type: String, default: null },
  },
  { ...baseSchemaOptions, collection: 'game_runs' },
);

// F08: settleStuck reads the HV's own active / settling runs; the purge and history read by start time
workspaceIndex(
  gameRunSchema,
  { userId: 1, status: 1 },
  { partialFilterExpression: { status: { $in: ['active', 'settling'] } } },
);
workspaceIndex(gameRunSchema, { userId: 1, startedAt: -1 });

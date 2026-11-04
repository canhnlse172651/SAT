import type { QuizEndReason, QuizQuestionType, QuizWord } from '@sat/shared';
import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  versionField,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const QUIZ_ROUND_MODEL = 'QuizRound';

/** `skipped` = "Bỏ qua câu hỏi" (V26-43): neither right nor wrong. */
export type QuizResult = 'correct' | 'wrong' | 'timeout' | 'skipped';

/** One of the 20 questions of a round; `correct` never leaves the server before the question is graded (AC-8.1). */
export interface QuizQuestionRow {
  wordId: string;
  type: QuizQuestionType;
  /** 4 option texts in A – D order: Chữ Hán, or pinyin for "Chữ Hán → Pinyin" (AC-5.3). */
  options: string[];
  correct: number;
  /** Content snapshot at the start of the round (AC-5.6). */
  word: QuizWord;
  /** When the system put the question out (its 30 s start); null until shown or while the audio is checked. */
  shownAt: Date | null;
  pendingAudio: boolean;
  /** Options removed by 50:50 (AC-9.1). */
  hidden: number[];
  choice: number | null;
  answeredAt: Date | null;
  result: QuizResult | null;
}

/**
 * 018 "Lượt AI là triệu phú" (spec §7). Never edited by people, never deleted except with the HV (AC-15.5). Each change is
 * a compare-and-set on `version`; the wallet document holds the bet (`quiz`) and `settled` says the wallet was closed.
 */
export interface QuizRoundDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  level: string;
  bet: number;
  requestId: string;
  status: 'active' | 'won' | 'lost';
  endReason: QuizEndReason | null;
  questions: QuizQuestionRow[];
  current: number;
  wrong: number;
  right: number;
  /** Index of the question where 50:50 was used, or null. */
  fifty: number | null;
  /** Index of the question skipped with "Bỏ qua câu hỏi", or null (V26-43; old rounds read null). */
  skip: number | null;
  startedAt: Date;
  /** Last action of the HV in the round (AC-11.8). */
  lastActionAt: Date;
  endedAt: Date | null;
  payout: number;
  /** The round ended while the HV was not on S25 (AC-11.6). */
  endedAway: boolean;
  seen: boolean;
  settled: boolean;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const sub = { _id: false, id: false } as const;

const wordSchema = new Schema<QuizWord>(
  {
    hanzi: { type: String, required: true },
    pinyin: { type: String, required: true },
    meaning: { type: String, required: true },
    audioUrl: { type: String, default: null },
  },
  sub,
);

const questionSchema = new Schema<QuizQuestionRow>(
  {
    wordId: { type: String, required: true },
    type: {
      type: String,
      enum: ['meaningToHanzi', 'hanziToPinyin', 'listenToHanzi'],
      required: true,
    },
    options: { type: [String], required: true },
    correct: { type: Number, required: true, min: 0, max: 3 },
    word: { type: wordSchema, required: true },
    shownAt: { type: Date, default: null },
    pendingAudio: { type: Boolean, default: false },
    hidden: { type: [Number], default: [] },
    choice: { type: Number, default: null },
    answeredAt: { type: Date, default: null },
    result: {
      type: String,
      enum: ['correct', 'wrong', 'timeout', 'skipped', null],
      default: null,
    },
  },
  sub,
);

export const quizRoundSchema = new Schema<QuizRoundDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    level: { type: String, required: true },
    bet: { type: Number, required: true, min: 1 },
    requestId: { type: String, required: true },
    status: { type: String, enum: ['active', 'won', 'lost'], required: true },
    endReason: {
      type: String,
      enum: ['completed', 'notEnough', 'thirdWrong', 'quit', 'idle', null],
      default: null,
    },
    questions: { type: [questionSchema], required: true },
    current: { type: Number, required: true, default: 0 },
    wrong: { type: Number, required: true, default: 0 },
    right: { type: Number, required: true, default: 0 },
    fifty: { type: Number, default: null },
    skip: { type: Number, default: null },
    startedAt: { type: Date, required: true },
    lastActionAt: { type: Date, required: true },
    endedAt: { type: Date, default: null },
    payout: { type: Number, required: true, default: 0 },
    endedAway: { type: Boolean, default: false },
    seen: { type: Boolean, default: false },
    settled: { type: Boolean, default: false },
    version: versionField,
  },
  { ...baseSchemaOptions, collection: 'quiz_rounds' },
);
workspaceIndex(quizRoundSchema, { userId: 1, status: 1, seen: 1 });
workspaceIndex(quizRoundSchema, { userId: 1, startedAt: -1 });

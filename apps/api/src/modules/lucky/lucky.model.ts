import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const LUCKY_DRAW_MODEL = 'LuckyDraw';
export const LUCKY_RESULT_MODEL = 'LuckyResult';
export const LUCKY_PLAYER_MODEL = 'LuckyPlayer';
export const LUCKY_META_MODEL = 'LuckyMeta';

/**
 * One draw of one workspace and one day (021 §7 "Lần quay số", AC-10.1): created at or after 20:00:00 VN with its 10
 * winners (never before — AC-10.3), `paying` while wallets still hold tickets of that day, then `done` — never changed
 * after (AC-10.5). `late` = done more than 5 minutes after 20:00 (a missed draw held later, AC-10.6).
 */
export interface LuckyDrawDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  day: string;
  drawAt: Date;
  winners: number[];
  status: 'paying' | 'done';
  completedAt: Date | null;
  late: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const luckyDrawSchema = new Schema<LuckyDrawDoc>(
  {
    workspaceId: workspaceIdField,
    day: { type: String, required: true },
    drawAt: { type: Date, required: true },
    winners: { type: [Number], required: true },
    status: { type: String, enum: ['paying', 'done'], required: true },
    completedAt: { type: Date, default: null },
    late: { type: Boolean, default: false },
  },
  { ...baseSchemaOptions, collection: 'lucky_draws' },
);
workspaceIndex(luckyDrawSchema, { day: 1 }, { unique: true });
workspaceIndex(luckyDrawSchema, { status: 1, day: -1 });
luckyDrawSchema.index({ status: 1 });

/**
 * One HV's tickets of one finished draw (021 §7 "Vé", "Đã xem kết quả"): written by the draw job before the wallet row is
 * settled (re-written until then), private to the HV (AC-15.1); `seenAt` = the result box was seen on some device.
 */
export interface LuckyResultDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  day: string;
  numbers: number[];
  wins: number[];
  payout: number;
  seenAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export const luckyResultSchema = new Schema<LuckyResultDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    day: { type: String, required: true },
    numbers: { type: [Number], default: [] },
    wins: { type: [Number], default: [] },
    payout: { type: Number, required: true, min: 0 },
    seenAt: { type: Date, default: null },
  },
  { ...baseSchemaOptions, collection: 'lucky_results' },
);
workspaceIndex(luckyResultSchema, { userId: 1, day: -1 }, { unique: true });

/** 021 §7 "Đã đọc cách chơi": the HV closed the "Cách chơi" box that opens once per account (AC-14.1). */
export interface LuckyPlayerDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  rulesSeenAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export const luckyPlayerSchema = new Schema<LuckyPlayerDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    rulesSeenAt: { type: Date, default: null },
  },
  { ...baseSchemaOptions, collection: 'lucky_players' },
);
workspaceIndex(luckyPlayerSchema, { userId: 1 }, { unique: true });

/**
 * Not a business document: `{ _id: 'release', at }` = when 021 first ran on this database ("021 được phát hành",
 * AC-10.1). A workspace's first draw is the first 20:00 after max(release, workspace created).
 */
export interface LuckyMetaDoc {
  _id: string;
  at: Date;
}

export const luckyMetaSchema = new Schema<LuckyMetaDoc>(
  { _id: { type: String, required: true }, at: { type: Date, required: true } },
  { collection: 'lucky_meta', versionKey: false },
);

import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const TEMPLE_PRAYER_MODEL = 'TemplePrayer';
export const TEMPLE_PRAYER_DAY_MODEL = 'TemplePrayerDay';

/**
 * 024 §7 "Lời cầu nguyện": one prayer of one HV, as written (AC-8.1), never edited or deleted (AC-8.3) except with the HV
 * (AC-14.6). `searchKey` = the folded text for T29's search (AC-13.1); `day` = the Vietnam day it was received (AC-8.2,
 * AC-13.2); `read` = the GV's "Đã đọc" (AC-13.5). `requestId` makes a resent submission the same prayer (AC-7.6).
 */
export interface TemplePrayerDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  requestId: string;
  text: string;
  searchKey: string;
  day: string;
  at: Date;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const templePrayerSchema = new Schema<TemplePrayerDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    requestId: { type: String, required: true },
    text: { type: String, required: true },
    searchKey: { type: String, required: true },
    day: { type: String, required: true },
    at: { type: Date, required: true },
    read: { type: Boolean, default: false },
  },
  { ...baseSchemaOptions, collection: 'temple_prayers' },
);
workspaceIndex(templePrayerSchema, { userId: 1, requestId: 1 }, { unique: true });
workspaceIndex(templePrayerSchema, { at: -1, _id: -1 });
workspaceIndex(templePrayerSchema, { userId: 1, at: -1, _id: -1 });
workspaceIndex(templePrayerSchema, { read: 1 });

/** Prayers received per HV per Vietnam day — the conditional counter behind "at most 10" (AC-8.2, NFR-6). */
export interface TemplePrayerDayDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  day: string;
  count: number;
}

export const templePrayerDaySchema = new Schema<TemplePrayerDayDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    day: { type: String, required: true },
    count: { type: Number, required: true, default: 0, min: 0 },
  },
  { ...baseSchemaOptions, collection: 'temple_prayer_days' },
);
workspaceIndex(templePrayerDaySchema, { userId: 1, day: 1 }, { unique: true });

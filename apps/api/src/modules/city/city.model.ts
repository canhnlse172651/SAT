import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const CITY_MESSAGE_MODEL = 'CityMessage';
export const CITY_BLOCK_MODEL = 'CityBlock';
export const CITY_RULES_MODEL = 'CityRules';

/** 24 h (AC-4.8): the TTL index removes a message within ~1 min of this (NFR-6 asks ≤ 1 h). */
export const CHANNEL_TTL_SECONDS = 24 * 60 * 60;

/** 020 "Tin nhắn Kênh chung" (§7): filtered text only; never edited; gone after 24 h or with its sender (AC-10.6). */
export interface CityMessageDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  text: string;
  /** Sent, by the system clock (business time, AC-4.3). */
  sentAt: Date;
  /** Real time of storage — the TTL index runs on it. */
  createdAt: Date;
}

export const cityMessageSchema = new Schema<CityMessageDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true, immutable: true },
    text: { type: String, required: true, maxlength: 4000 },
    sentAt: { type: Date, required: true },
  },
  {
    ...baseSchemaOptions,
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'city_messages',
  },
);
workspaceIndex(cityMessageSchema, { sentAt: -1 });
workspaceIndex(cityMessageSchema, { userId: 1 });
cityMessageSchema.index({ createdAt: 1 }, { expireAfterSeconds: CHANNEL_TTL_SECONDS });

/** 020 "Việc chặn" (§7): one direction, kept until "Bỏ chặn" or either HV is deleted. */
export interface CityBlockDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  blockedId: Types.ObjectId;
  createdAt: Date;
}

export const cityBlockSchema = new Schema<CityBlockDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true, immutable: true },
    blockedId: { type: Schema.Types.ObjectId, required: true, immutable: true },
  },
  {
    ...baseSchemaOptions,
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'city_blocks',
  },
);
workspaceIndex(cityBlockSchema, { userId: 1, blockedId: 1 }, { unique: true });
workspaceIndex(cityBlockSchema, { blockedId: 1 });

/** 020 "Ghi nhận quy tắc" (§7, AC-8.2). */
export interface CityRulesDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  acceptedAt: Date;
}

export const cityRulesSchema = new Schema<CityRulesDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true, immutable: true },
    acceptedAt: { type: Date, required: true },
  },
  { ...baseSchemaOptions, timestamps: false, collection: 'city_rules' },
);
workspaceIndex(cityRulesSchema, { userId: 1 }, { unique: true });

import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const CONVERSATION_PROGRESS_MODEL = 'ConversationProgress';

/**
 * 022 §7 "Tiến độ tình huống": one HV's completed situation — the fewest mistakes of all its completions ("Lần tốt
 * nhất", AC-10.1). Private to the HV (AC-12.1); deleted with the HV by `GamePurge` (AC-12.4).
 */
export interface ConversationProgressDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  situationId: string;
  best: number;
  completions: number;
  lastAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const conversationProgressSchema = new Schema<ConversationProgressDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    situationId: { type: String, required: true },
    best: { type: Number, required: true, min: 0 },
    completions: { type: Number, required: true, default: 0, min: 0 },
    lastAt: { type: Date, required: true },
  },
  { ...baseSchemaOptions, collection: 'conversation_progress' },
);
workspaceIndex(conversationProgressSchema, { userId: 1, situationId: 1 }, { unique: true });

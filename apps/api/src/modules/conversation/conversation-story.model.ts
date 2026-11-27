import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  versionField,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const CONVERSATION_STORY_MODEL = 'ConversationStory';

/**
 * 022 V26-55 §7 "Tiến độ câu chuyện": one HV's restaurant story — the open run with its finished stages (saved per
 * stage, AC-19.2), whether the story was ever completed and the fewest mistakes of a completed run (AC-19.5). Changes
 * go through compare-and-set on `version` (two devices — NFR-14). Private to the HV (AC-12.1); deleted with the HV by
 * `GamePurge` (AC-12.4).
 */
export interface ConversationStoryDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  storyId: string;
  completed: boolean;
  best: number | null;
  completions: number;
  /** `day` = the Vietnam day the run began; a run of an earlier day is not resumed (owner 2026-11-27). */
  run: { id: string; day?: string; stages: { n: number; mistakes: number }[] } | null;
  /** The id of the last completed run: a resent last stage is answered, not refused. */
  lastRunId: string | null;
  /** The different stages learnt on `todayDay` (Vietnam day): "Hôm nay {k}/5" and 023 "Hoàn thành chủ đề Nhà hàng". */
  todayDay?: string | null;
  todayStages?: number[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const stageSchema = new Schema(
  {
    n: { type: Number, required: true, min: 1, max: 5 },
    mistakes: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);
const runSchema = new Schema(
  {
    id: { type: String, required: true },
    day: { type: String },
    stages: { type: [stageSchema], default: [] },
  },
  { _id: false },
);

export const conversationStorySchema = new Schema<ConversationStoryDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    storyId: { type: String, required: true },
    completed: { type: Boolean, required: true, default: false },
    best: { type: Number, default: null, min: 0 },
    completions: { type: Number, required: true, default: 0, min: 0 },
    run: { type: runSchema, default: null },
    lastRunId: { type: String, default: null },
    todayDay: { type: String, default: null },
    todayStages: { type: [Number], default: [] },
    version: versionField,
  },
  { ...baseSchemaOptions, collection: 'conversation_story' },
);
workspaceIndex(conversationStorySchema, { userId: 1, storyId: 1 }, { unique: true });

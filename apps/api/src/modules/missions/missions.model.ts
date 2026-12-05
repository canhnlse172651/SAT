import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  versionField,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const DAILY_MISSION_MODEL = 'DailyMission';

export interface MissionPickRow {
  id: string;
  progress: number;
  completedAt: Date | null;
}

/**
 * 023 "Nhiệm vụ của ngày" (§7): one document per HV per Vietnam day — the 3 picks (easy, medium, hard), Store items
 * already counted, and whether the daily box was closed / the panel opened. Claimed state lives in the 017 wallet
 * (`missionClaims` + ledger), so the credit and its marker are one write (plan REQ-10).
 */
export interface DailyMissionDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  day: string;
  picks: MissionPickRow[];
  tried: string[];
  /** V26-89: the conversation topics drawn in the current round of the 9, this day's included (oldest first). */
  topicBag: string[];
  boxSeen: boolean;
  panelSeen: boolean;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const pickSchema = new Schema<MissionPickRow>(
  {
    id: { type: String, required: true },
    progress: { type: Number, required: true, min: 0 },
    completedAt: { type: Date, default: null },
  },
  { _id: false, id: false },
);

export const dailyMissionSchema = new Schema<DailyMissionDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    day: { type: String, required: true },
    picks: { type: [pickSchema], default: [] },
    tried: { type: [String], default: [] },
    topicBag: { type: [String], default: [] },
    boxSeen: { type: Boolean, default: false },
    panelSeen: { type: Boolean, default: false },
    version: versionField,
  },
  { ...baseSchemaOptions, collection: 'daily_missions' },
);
workspaceIndex(dailyMissionSchema, { userId: 1, day: 1 }, { unique: true });

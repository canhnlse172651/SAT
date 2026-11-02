import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  versionField,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const PROFILE_MODEL = 'StudentProfile';

export interface PhotoRef {
  fileId: string;
  updatedAt: Date;
}

/** 011: one row per HV, created on the first change (photo, notice, figure). No row = defaults everywhere. */
export interface ProfileDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  avatar: PhotoRef | null;
  cover: PhotoRef | null;
  /** AC-13.2: what the GV removed since the HV last chose "Đã hiểu". */
  removedNotice: { avatar: boolean; cover: boolean; at: Date } | null;
  /** REQ-16 / REQ-17: compact code of `@sat/shared` `encodeFigure`; null = the default figure. */
  figure: string | null;
  figureSavedAt: Date | null;
  /** AC-19.1 (ADR-0012): the legacy code whose worn items were already gifted; absent / null = not converted. */
  figureGiftCode?: string | null;
  /** AC-6.6: times of the photo saves of the last 24 h. */
  photoSaves: Date[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const photoRef = new Schema<PhotoRef>(
  { fileId: { type: String, required: true }, updatedAt: { type: Date, required: true } },
  { _id: false },
);

export const profileSchema = new Schema<ProfileDoc>(
  {
    workspaceId: workspaceIdField,
    userId: { type: Schema.Types.ObjectId, required: true },
    avatar: { type: photoRef, default: null },
    cover: { type: photoRef, default: null },
    removedNotice: {
      type: new Schema({ avatar: Boolean, cover: Boolean, at: Date }, { _id: false }),
      default: null,
    },
    figure: { type: String, default: null, maxlength: 16 },
    figureSavedAt: { type: Date, default: null },
    figureGiftCode: { type: String, default: null, maxlength: 16 },
    photoSaves: { type: [Date], default: [] },
    version: versionField,
  },
  { ...baseSchemaOptions, collection: 'profiles' },
);
workspaceIndex(profileSchema, { userId: 1 }, { unique: true });
// Photo files are looked up by id when served (AC-14.2) and when /api/files refuses them.
profileSchema.index({ 'avatar.fileId': 1 }, { sparse: true });
profileSchema.index({ 'cover.fileId': 1 }, { sparse: true });

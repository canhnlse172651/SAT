import { Schema, type Types } from 'mongoose';
import {
  baseSchemaOptions,
  versionField,
  workspaceIdField,
  workspaceIndex,
} from '../../common/persistence/base-schema.js';

export const STORE_PRICE_MODEL = 'StorePrice';

/** `store_prices` — a workspace's own price of one Store item (017 REQ-14 – REQ-16, data-model §2). */
export interface StorePriceDoc {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  itemId: string;
  /** null = follow the current default (never set, set equal to the default, or restored — AC-14.2, AC-15.1). */
  price: number | null;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export const storePriceSchema = new Schema<StorePriceDoc>(
  {
    workspaceId: workspaceIdField,
    itemId: { type: String, required: true },
    price: { type: Number, default: null, min: 10, max: 100_000 },
    version: versionField,
  },
  { ...baseSchemaOptions, collection: 'store_prices' },
);

workspaceIndex(storePriceSchema, { itemId: 1 }, { unique: true });

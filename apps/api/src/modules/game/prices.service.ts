import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { STORE_ITEMS, storeItem } from '@sat/shared';
import type { Model } from 'mongoose';
import { scoped } from '../../common/tenancy/scoped.js';
import { STORE_PRICE_MODEL, type StorePriceDoc } from './prices.model.js';

/** 017 REQ-14 – REQ-16: the workspace's Store prices — its own row when set, else the default (data-model §2). */
@Injectable()
export class PricesService {
  constructor(@InjectModel(STORE_PRICE_MODEL) private readonly prices: Model<StorePriceDoc>) {}

  private async rows(workspaceId: string): Promise<Map<string, StorePriceDoc>> {
    const rows = await scoped(this.prices, workspaceId).find().lean<StorePriceDoc[]>();
    return new Map(rows.map((r) => [r.itemId, r]));
  }

  /** Effective price of every item of the catalogue for `workspaceId` (AC-16.1). */
  async effectiveAll(workspaceId: string): Promise<Map<string, number>> {
    const rows = await this.rows(workspaceId);
    return new Map(STORE_ITEMS.map((i) => [i.id, rows.get(i.id)?.price ?? i.defaultPrice]));
  }

  /** Effective price of one item, or null for an id outside the catalogue. */
  async effective(workspaceId: string, itemId: string): Promise<number | null> {
    const item = storeItem(itemId);
    if (!item) return null;
    const row = await scoped(this.prices, workspaceId).findOne({ itemId }).lean<StorePriceDoc>();
    return row?.price ?? item.defaultPrice;
  }
}

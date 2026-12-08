import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ERROR_CODES, type PriceRow, STORE_ITEMS, type StoreItemDef, storeItem } from '@sat/shared';
import type { Model } from 'mongoose';
import { updateWithVersion } from '../../common/persistence/version.js';
import { notFound } from '../../common/tenancy/not-found.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { AppError } from '../../errors.js';
import { STORE_PRICE_MODEL, type StorePriceDoc } from './prices.model.js';

const DUPLICATE_KEY = 11000;

/** 017 REQ-14 – REQ-16: the workspace's Store prices — its own row when set, else the default (data-model §2). */
@Injectable()
export class PricesService {
  private readonly log = new Logger('store');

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

  /** T28 (AC-14.1, AC-14.2): the 28 items in catalogue order; an item without a row is at version 0. */
  async list(workspaceId: string): Promise<PriceRow[]> {
    const rows = await this.rows(workspaceId);
    return STORE_ITEMS.map((i) => this.row(i, rows.get(i.id) ?? null));
  }

  /**
   * "Lưu" (AC-14.4, AC-14.6, AC-16.2): the price for the GV's workspace; equal to the default it is stored as "follow
   * the default" (AC-14.2). `expectedVersion` 0 creates the row — a row created meanwhile answers 409 with its time.
   */
  async save(workspaceId: string, itemId: string, price: number, expectedVersion: number) {
    const item = this.item(itemId);
    const stored = price === item.defaultPrice ? null : price;
    const row = await this.write(workspaceId, item, expectedVersion, stored, 'save');
    this.log.log({
      action: 'store.price.save',
      result: 'ok',
      itemId,
      price,
      custom: stored !== null,
    });
    return row;
  }

  /** "Khôi phục giá mặc định" (AC-15.1, AC-15.2). */
  async restore(workspaceId: string, itemId: string, expectedVersion: number) {
    const item = this.item(itemId);
    const row = await this.write(workspaceId, item, expectedVersion, null, 'restore');
    this.log.log({ action: 'store.price.restore', result: 'ok', itemId });
    return row;
  }

  /**
   * NFR-9: a save / restore refused before it reached the store (its body not valid) — the reason only, never the body;
   * an id outside the catalogue is not echoed into the log.
   */
  logRejected(itemId: string, op: 'save' | 'restore', reason: 'invalid') {
    this.log.warn({
      action: 'store.price.rejected',
      result: 'rejected',
      reason,
      itemId: storeItem(itemId) ? itemId : null,
      op,
    });
  }

  /** AC-15.6: an id outside the catalogue answers like missing content. */
  private item(itemId: string): StoreItemDef {
    const item = storeItem(itemId);
    if (!item) throw notFound();
    return item;
  }

  private async write(
    workspaceId: string,
    item: StoreItemDef,
    expectedVersion: number,
    price: number | null,
    action: 'save' | 'restore',
  ): Promise<PriceRow> {
    const scope = scoped(this.prices, workspaceId);
    try {
      if (expectedVersion === 0) {
        const existing = await scope.findOne({ itemId: item.id }).lean<StorePriceDoc>();
        if (existing) throw this.conflict(existing);
        // restoring an item that never had its own price changes nothing
        if (price === null) return this.row(item, null);
        const created = await scope.create({ itemId: item.id, price });
        return this.row(item, created.toObject<StorePriceDoc>());
      }
      const updated = await updateWithVersion(scope, { itemId: item.id }, expectedVersion, {
        price,
      });
      return this.row(item, updated);
    } catch (caught) {
      let err = caught;
      // two first saves raced on the unique index: the loser gets the winner's version and time
      if ((caught as { code?: unknown }).code === DUPLICATE_KEY) {
        const winner = await scope.findOne({ itemId: item.id }).lean<StorePriceDoc>();
        if (winner) err = this.conflict(winner);
      }
      if (err instanceof AppError && err.status === 409)
        this.log.warn({
          action: 'store.price.rejected',
          result: 'rejected',
          reason: 'conflict',
          itemId: item.id,
          op: action,
        });
      throw err;
    }
  }

  /** AC-14.6: someone else saved first — their version and time. */
  private conflict(row: StorePriceDoc): AppError {
    return new AppError(409, ERROR_CODES.CONFLICT, 'Nội dung đã được người khác cập nhật.', {
      currentVersion: row.version,
      updatedAt: row.updatedAt,
    });
  }

  private row(item: StoreItemDef, doc: StorePriceDoc | null): PriceRow {
    return {
      id: item.id,
      slot: item.slot,
      tier: item.tier,
      defaultPrice: item.defaultPrice,
      price: doc?.price ?? item.defaultPrice,
      custom: doc?.price != null,
      version: doc?.version ?? 0,
      updatedAt: doc?.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
    };
  }
}

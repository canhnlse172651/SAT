import { Injectable } from '@nestjs/common';
import { STORE_ITEMS, storeItem } from '@sat/shared';
import { toWalletState, WalletService } from './wallet.service.js';

export interface OwnedItem {
  itemId: string;
  source: 'purchase' | 'conversion';
  /** ISO-8601 UTC. */
  at: string;
}

/** 017 -> 011 (contracts/ports.ts §2): what the HV owns, and conversion gifts. */
@Injectable()
export class OwnedItems {
  constructor(private readonly wallet: WalletService) {}

  /** Owned items in catalogue order (STORE_ITEMS). */
  async list(workspaceId: string, userId: string): Promise<OwnedItem[]> {
    const doc = await this.wallet.ensure(workspaceId, userId);
    const byId = new Map(toWalletState(doc).owned.map((o) => [o.itemId, o]));
    return STORE_ITEMS.flatMap((i) => {
      const o = byId.get(i.id);
      return o ? [{ itemId: o.itemId, source: o.source, at: new Date(o.at).toISOString() }] : [];
    });
  }

  async ownedIds(workspaceId: string, userId: string): Promise<Set<string>> {
    const doc = await this.wallet.ensure(workspaceId, userId);
    return new Set(doc.owned.map((o) => o.itemId));
  }

  /** Idempotent; unknown ids throw (programming error). Returns the ids newly granted. */
  async grantConversion(
    workspaceId: string,
    userId: string,
    itemIds: readonly string[],
  ): Promise<string[]> {
    const unknown = itemIds.filter((id) => !storeItem(id));
    if (unknown.length > 0) throw new Error(`Unknown store item id: ${unknown.join(', ')}`);
    const before = await this.ownedIds(workspaceId, userId);
    const fresh = [...new Set(itemIds)].filter((id) => !before.has(id));
    if (fresh.length > 0) await this.wallet.grant(workspaceId, userId, fresh);
    return fresh;
  }
}

import { Inject, Injectable, Optional } from '@nestjs/common';
import { STORE_ITEMS, type StoreCatalogue } from '@sat/shared';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { FiguresReader } from '../profile/figures.module.js';
import { FIGURE_CONVERSION, type FigureConversionApi } from './figure-conversion.port.js';
import { PricesService } from './prices.service.js';
import { RunsService } from './runs.service.js';
import { WalletService } from './wallet.service.js';

/** 017 S24 "Cửa hàng" (REQ-9 – REQ-11, REQ-16): the catalogue at the workspace's prices and the HV's purchases. */
@Injectable()
export class StoreService {
  constructor(
    private readonly wallet: WalletService,
    private readonly prices: PricesService,
    private readonly runs: RunsService,
    private readonly figures: FiguresReader,
    // 011 binds it (conversion gifts); unbound → nothing to convert (contracts/ports.ts §5)
    @Optional() @Inject(FIGURE_CONVERSION) private readonly conversion: FigureConversionApi | null,
  ) {}

  /** Items a figure from before V26-25 wears are owned before the Store shows them (011 AC-19.1). */
  private async converted(p: AuthPrincipal): Promise<void> {
    await this.conversion?.ensureConverted(p.workspaceId, p.userId);
  }

  /** AC-9.1, AC-9.2, AC-9.6, AC-16.1: 28 items in catalogue order, the workspace price, owned flags, balance. */
  async catalogue(p: AuthPrincipal): Promise<StoreCatalogue> {
    await this.runs.settleStuck(p);
    await this.converted(p);
    const [doc, prices, codes] = await Promise.all([
      this.wallet.ensure(p.workspaceId, p.userId),
      this.prices.effectiveAll(p.workspaceId),
      this.figures.codes(p.workspaceId, [p.userId]),
    ]);
    const owned = new Set(doc.owned.map((o) => o.itemId));
    return {
      balance: doc.balance,
      items: STORE_ITEMS.map((i) => ({
        id: i.id,
        slot: i.slot,
        tier: i.tier,
        price: prices.get(i.id) ?? i.defaultPrice,
        owned: owned.has(i.id),
      })),
      figure: codes.get(p.userId) ?? null,
    };
  }
}

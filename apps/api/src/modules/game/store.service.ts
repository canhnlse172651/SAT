import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import {
  ERROR_CODES,
  GAME_ERROR_CODES,
  type PurchaseOutcome,
  STORE_ITEMS,
  STORE_MESSAGES,
  type StoreCatalogue,
  purchaseRequestSchema,
} from '@sat/shared';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';
import { FiguresReader } from '../profile/figures.module.js';
import { FIGURE_CONVERSION, type FigureConversionApi } from './figure-conversion.port.js';
import { PricesService } from './prices.service.js';
import { RunsService } from './runs.service.js';
import { WalletService } from './wallet.service.js';

/** 017 S24 "Cửa hàng" (REQ-9 – REQ-11, REQ-16): the catalogue at the workspace's prices and the HV's purchases. */
@Injectable()
export class StoreService {
  private readonly log = new Logger('store');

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

  /**
   * Buy one item (AC-10.2 – AC-10.9, AC-11.1, AC-16.3): a repeated `requestId` answers as the first purchase before any
   * price check (F07); an unknown item or another price than the workspace's current one → PRICE_CHANGED; then debit +
   * ownership + ledger row in one compare-and-set write — never below 0 xu, never twice.
   */
  async purchase(p: AuthPrincipal, body: unknown): Promise<PurchaseOutcome> {
    const req = parse(purchaseRequestSchema, body);
    await this.converted(p);
    const doc = await this.wallet.ensure(p.workspaceId, p.userId);
    const replay = doc.owned.find((o) => o.requestId === req.requestId);
    if (replay) return this.bought(p, replay.itemId, replay.price ?? req.price, true);

    const price = await this.prices.effective(p.workspaceId, req.itemId);
    if (price === null || price !== req.price) {
      this.log.warn({
        action: 'store.purchase.rejected',
        result: 'rejected',
        reason: 'priceChanged',
        itemId: req.itemId,
      });
      throw new AppError(409, GAME_ERROR_CODES.PRICE_CHANGED, STORE_MESSAGES.priceChanged, {
        price,
      });
    }
    let result: Awaited<ReturnType<WalletService['purchase']>>;
    try {
      result = await this.wallet.purchase(p.workspaceId, p.userId, {
        itemId: req.itemId,
        price,
        requestId: req.requestId,
      });
    } catch (err) {
      // AC-10.9: nothing changed; the HV may try again
      if (err instanceof AppError && err.status === 503)
        throw new AppError(503, ERROR_CODES.INTERNAL, STORE_MESSAGES.purchaseFailed);
      throw err;
    }
    if (!result.ok) {
      this.log.warn({
        action: 'store.purchase.rejected',
        result: 'rejected',
        reason: result.reason,
        itemId: req.itemId,
      });
      if (result.reason === 'ALREADY_OWNED')
        throw new AppError(409, GAME_ERROR_CODES.ALREADY_OWNED, STORE_MESSAGES.alreadyOwned);
      throw new AppError(409, GAME_ERROR_CODES.INSUFFICIENT_COINS, STORE_MESSAGES.notEnoughCoins, {
        balance: result.balance,
      });
    }
    this.log.log({
      action: 'store.purchase',
      result: 'ok',
      itemId: req.itemId,
      price,
      replayed: result.replayed,
    });
    return this.bought(p, req.itemId, price, result.replayed);
  }

  private async bought(
    p: AuthPrincipal,
    itemId: string,
    price: number,
    replayed: boolean,
  ): Promise<PurchaseOutcome> {
    return { itemId, price, wallet: await this.wallet.summary(p.workspaceId, p.userId), replayed };
  }
}

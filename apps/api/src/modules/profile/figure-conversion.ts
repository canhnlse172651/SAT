import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { decodeFigure, isLegacyFigureCode, wornPurchasables } from '@sat/shared';
import { type Model, Types } from 'mongoose';
import { scoped } from '../../common/tenancy/scoped.js';
import type { FigureConversionApi } from '../game/figure-conversion.port.js';
import { OwnedItems } from '../game/owned-items.js';
import { PROFILE_MODEL, type ProfileDoc } from './profile.model.js';

type Row = Pick<ProfileDoc, 'workspaceId' | 'userId' | 'figure' | 'figureGiftCode'> & {
  _id: Types.ObjectId;
};

export interface ConversionSummary {
  /** Rows selected: a legacy code not converted yet. */
  scanned: number;
  /** Rows marked (unreadable ones included). */
  converted: number;
  /** Legacy codes that decode to null: marked, nothing granted. */
  unreadable: number;
  /** Item ownerships newly recorded. */
  granted: number;
}

const PROJECTION = { _id: 1, workspaceId: 1, userId: 1, figure: 1, figureGiftCode: 1 } as const;

/** A legacy (10-character) code whose items were not gifted yet (data-model §5). */
const needsConversion = (row: Row | null): row is Row & { figure: string } =>
  !!row?.figure && isLegacyFigureCode(row.figure) && (row.figureGiftCode ?? null) !== row.figure;

/**
 * 011 REQ-19 (AC-19.1, ADR-0012): figures saved before V26-25 keep the items they wear as "Quà chuyển đổi" (no xu, no
 * ledger row). A boot batch over every workspace — the only cross-workspace read of `profiles` (plan §9, §14) — plus a
 * per-HV safety net called before the HV's own figure reads and by 017's Store (`FIGURE_CONVERSION`). The marker names
 * the converted code, so a different legacy code stored later (rolling deploy, rollback) is converted again (V26-32).
 */
@Injectable()
export class FigureConversion implements FigureConversionApi, OnApplicationBootstrap {
  private readonly log = new Logger('profile');

  constructor(
    @InjectModel(PROFILE_MODEL) private readonly profiles: Model<ProfileDoc>,
    private readonly owned: OwnedItems,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const summary = await this.runBatch();
    this.log.log({ action: 'profile.figure.conversion_batch', ...summary });
  }

  async runBatch(): Promise<ConversionSummary> {
    const summary: ConversionSummary = { scanned: 0, converted: 0, unreadable: 0, granted: 0 };
    const cursor = this.profiles
      .find({
        figure: /^[0-9a-z]{10}$/,
        $expr: { $ne: [{ $ifNull: ['$figureGiftCode', null] }, '$figure'] },
      })
      .select(PROJECTION)
      .lean<Row>()
      .cursor();
    for await (const row of cursor) {
      if (!needsConversion(row)) continue;
      summary.scanned += 1;
      const r = await this.convert(row);
      if (r.marked) summary.converted += 1;
      if (r.unreadable) summary.unreadable += 1;
      summary.granted += r.granted;
    }
    return summary;
  }

  /** Safety net for one HV; never throws for an HV without a profile row. */
  async ensureConverted(workspaceId: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId)) return;
    const row = await scoped(this.profiles, workspaceId)
      .findOne({ userId: new Types.ObjectId(userId) })
      .select(PROJECTION)
      .lean<Row>();
    if (needsConversion(row)) await this.convert(row);
  }

  private async convert(row: Row & { figure: string }) {
    const code = row.figure;
    const figure = decodeFigure(code);
    const items = figure ? wornPurchasables(figure) : [];
    const workspaceId = String(row.workspaceId);
    const userId = String(row.userId);
    const fresh = items.length ? await this.owned.grantConversion(workspaceId, userId, items) : [];
    // marks only when the code is still the one converted (a newer save is picked up again by the rule)
    const res = await this.profiles.updateOne(
      { _id: row._id, figure: code },
      { $set: { figureGiftCode: code } },
    );
    this.log.log({
      action: 'profile.figure.conversion_gift',
      userId,
      workspaceId,
      items: fresh,
      result: figure ? 'converted' : 'unreadable',
    });
    return { marked: res.modifiedCount > 0, unreadable: !figure, granted: fresh.length };
  }
}

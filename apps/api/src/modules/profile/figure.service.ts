import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  ERROR_CODES,
  type MyFigure,
  type OwnedFigureItems,
  PROFILE_MESSAGES as M,
  decodeFigure,
  encodeFigure,
  figureRejection,
  figureSchema,
  fitToBase,
  storeItem,
  withoutGarmentColors,
  wornPurchasables,
} from '@sat/shared';
import { type Model, Types } from 'mongoose';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { scoped } from '../../common/tenancy/scoped.js';
import { AppError } from '../../errors.js';
import { OwnedItems } from '../game/owned-items.js';
import { FigureConversion } from './figure-conversion.js';
import { PROFILE_MODEL, type ProfileDoc } from './profile.model.js';

/**
 * 011 REQ-16 … REQ-18: the HV's saved chibi figure. Last write wins (AC-17.7); the GV has no access (AC-18.2). Items sold
 * in the Store may only be worn when the HV owns them (017's `OwnedItems`, AC-17.4).
 */
@Injectable()
export class FigureService {
  private readonly log = new Logger('profile');

  constructor(
    @InjectModel(PROFILE_MODEL) private readonly profiles: Model<ProfileDoc>,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly owned: OwnedItems,
    private readonly conversion: FigureConversion,
  ) {}

  private key(p: AuthPrincipal) {
    return { userId: new Types.ObjectId(p.userId) };
  }

  /**
   * The saved figure as it is shown everywhere (V26-33): garment colours at their constants (AC-19.3) and items of the
   * other gender taken off (AC-19.4), so the modal compares against what the HV sees. The stored code is not rewritten.
   */
  private view(row: Pick<ProfileDoc, 'figure' | 'figureSavedAt'> | null): MyFigure {
    const decoded = row?.figure ? decodeFigure(row.figure) : null;
    const figure = decoded ? withoutGarmentColors(fitToBase(decoded).figure) : null;
    return {
      figure,
      savedAt: figure && row?.figureSavedAt ? row.figureSavedAt.toISOString() : null,
    };
  }

  async get(p: AuthPrincipal): Promise<MyFigure> {
    // AC-19.1 safety net: a legacy figure keeps its items before anything reads or changes it
    await this.conversion.ensureConverted(p.workspaceId, p.userId);
    const row = await scoped(this.profiles, p.workspaceId)
      .findOne(this.key(p))
      .select({ figure: 1, figureSavedAt: 1 })
      .lean<ProfileDoc>();
    return this.view(row);
  }

  /**
   * AC-17.1, AC-17.4: the whole figure, every group from the catalogue, no item of the other gender, or nothing is saved;
   * garment colours are stored as the constants, never refused (AC-19.3).
   */
  async save(p: AuthPrincipal, body: unknown): Promise<MyFigure> {
    const rejection = figureRejection(body);
    if (rejection) {
      const { group, reason } = rejection;
      // NFR-11: what was refused, never who (no name / e-mail).
      this.log.warn({ action: 'profile.figure.save', result: 'rejected', group, reason });
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, M.figureInvalid, { group, reason });
    }
    const figure = withoutGarmentColors(figureSchema.parse(body));
    await this.conversion.ensureConverted(p.workspaceId, p.userId);
    const worn = wornPurchasables(figure);
    if (worn.length > 0) {
      const owned = await this.owned.ownedIds(p.workspaceId, p.userId);
      const itemId = worn.find((id) => !owned.has(id));
      if (itemId) {
        const group = storeItem(itemId)?.slot ?? 'hat';
        this.log.warn({
          action: 'profile.figure.save',
          result: 'rejected',
          group,
          reason: 'notOwned',
          itemId,
        });
        throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, M.figureInvalid, {
          group,
          reason: 'notOwned',
          itemId,
        });
      }
    }
    const now = this.clock.now();
    // Upsert: scoped() has no upsert, so the workspace is put in the filter explicitly (same isolation).
    await this.profiles.updateOne(
      { workspaceId: new Types.ObjectId(p.workspaceId), ...this.key(p) },
      {
        $set: { figure: encodeFigure(figure), figureSavedAt: now },
        $setOnInsert: { avatar: null, cover: null, removedNotice: null, photoSaves: [] },
        $inc: { version: 1 },
      },
      { upsert: true },
    );
    this.log.log({ action: 'profile.figure.save', result: 'ok' });
    return { figure, savedAt: now.toISOString() };
  }

  /** AC-16.12, AC-18.5: the caller's own items, ids only, in catalogue order (never another HV's). */
  async items(p: AuthPrincipal): Promise<OwnedFigureItems> {
    await this.conversion.ensureConverted(p.workspaceId, p.userId);
    const items = await this.owned.list(p.workspaceId, p.userId);
    return { itemIds: items.map((i) => i.itemId) };
  }

  /** AC-17.2: back to the default figure. */
  async reset(p: AuthPrincipal): Promise<MyFigure> {
    await scoped(this.profiles, p.workspaceId).updateOne(this.key(p), {
      $set: { figure: null, figureSavedAt: null },
      $inc: { version: 1 },
    });
    this.log.log({ action: 'profile.figure.reset', result: 'ok' });
    return { figure: null, savedAt: null };
  }
}

import { Body, Controller, Get, HttpCode, Param, Post, Put } from '@nestjs/common';
import { storePriceSchema } from '@sat/shared';
import { z } from 'zod';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { parse } from '../../common/validation/parse.js';
import { PricesService } from './prices.service.js';

const expectedVersion = z.number().int().min(0);
const saveBody = z.object({ price: storePriceSchema, expectedVersion }).strict();
const restoreBody = z.object({ expectedVersion }).strict();

/**
 * T28 "Giá Cửa hàng" for the GV of the workspace (017 REQ-14, REQ-15): list, save and restore prices — nothing else
 * (AC-15.3). An HV or an unknown item gets the uniform 404 (AC-15.6).
 */
@Roles('GV')
@Controller('store/prices')
export class PricesController {
  constructor(private readonly prices: PricesService) {}

  @Get()
  async list(@CurrentUser() p: AuthPrincipal) {
    return { items: await this.prices.list(p.workspaceId) };
  }

  @Put(':itemId')
  save(@CurrentUser() p: AuthPrincipal, @Param('itemId') itemId: string, @Body() body: unknown) {
    const req = this.parseOrLog(saveBody, body, itemId, 'save');
    return this.prices.save(p.workspaceId, itemId, req.price, req.expectedVersion);
  }

  @Post(':itemId/restore')
  @HttpCode(200)
  restore(@CurrentUser() p: AuthPrincipal, @Param('itemId') itemId: string, @Body() body: unknown) {
    const req = this.parseOrLog(restoreBody, body, itemId, 'restore');
    return this.prices.restore(p.workspaceId, itemId, req.expectedVersion);
  }

  /** NFR-9: a body refused by validation is a refused save / restore too — logged before the 400. */
  private parseOrLog<T extends z.ZodType>(
    schema: T,
    body: unknown,
    itemId: string,
    op: 'save' | 'restore',
  ) {
    try {
      return parse(schema, body);
    } catch (err) {
      this.prices.logRejected(itemId, op, 'invalid');
      throw err;
    }
  }
}

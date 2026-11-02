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
    const req = parse(saveBody, body);
    return this.prices.save(p.workspaceId, itemId, req.price, req.expectedVersion);
  }

  @Post(':itemId/restore')
  @HttpCode(200)
  restore(@CurrentUser() p: AuthPrincipal, @Param('itemId') itemId: string, @Body() body: unknown) {
    const req = parse(restoreBody, body);
    return this.prices.restore(p.workspaceId, itemId, req.expectedVersion);
  }
}

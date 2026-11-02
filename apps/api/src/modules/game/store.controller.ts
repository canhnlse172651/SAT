import { Body, Controller, Get, Post } from '@nestjs/common';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { StoreService } from './store.service.js';

/** 017 S24 for the HV (REQ-9 – REQ-11); a GV gets the uniform 404 (AC-1.4). */
@Roles('HV')
@Controller('store')
export class StoreController {
  constructor(private readonly store: StoreService) {}

  @Get()
  catalogue(@CurrentUser() p: AuthPrincipal) {
    return this.store.catalogue(p);
  }

  /** "Mua" confirmed (AC-10.2); the same requestId may be sent again (AC-10.8). */
  @Post('purchases')
  purchase(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.store.purchase(p, body);
  }
}

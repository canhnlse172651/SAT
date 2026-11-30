import { type DynamicModule, Module } from '@nestjs/common';
import { TempleAdminController } from './temple-admin.controller.js';
import { TempleDevController } from './temple-dev.controller.js';
import { TempleHub } from './temple-hub.js';
import { TempleLive } from './temple-live.js';
import { TempleController } from './temple.controller.js';
import { TempleService } from './temple.service.js';

export interface TempleModuleOptions {
  /** Dev / test: `/api/dev/temple/*` (bots in the hall, a dropped stream). */
  devHelpers: boolean;
}

/**
 * Module 024 — Chùa (S32, T29). The prayer collections are registered by the global `GameWalletModule` so `GamePurge`
 * deletes them with the HV (AC-14.6); offerings live in the 017 wallet.
 */
@Module({})
export class TempleModule {
  static forRoot(options: TempleModuleOptions): DynamicModule {
    return {
      module: TempleModule,
      controllers: [
        TempleController,
        TempleAdminController,
        ...(options.devHelpers ? [TempleDevController] : []),
      ],
      providers: [TempleService, TempleHub, TempleLive],
    };
  }
}

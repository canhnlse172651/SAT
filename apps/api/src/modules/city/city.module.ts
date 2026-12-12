import { type DynamicModule, Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PHOTO_VIEWERS } from '../profile/photo-viewers.port.js';
import { CityDevController } from './city-dev.controller.js';
import { CityHub } from './city-hub.js';
import { CityProfiles } from './city-profile.js';
import { CityController } from './city.controller.js';
import {
  CITY_BLOCK_MODEL,
  CITY_MESSAGE_MODEL,
  CITY_RULES_MODEL,
  cityBlockSchema,
  cityMessageSchema,
  cityRulesSchema,
} from './city.model.js';
import { CityService } from './city.service.js';

export interface CityModuleOptions {
  /** Dev / test: `/api/dev/city/*` QA helpers (bots, rules reset). */
  devHelpers: boolean;
}

/**
 * Module 020 — Thành phố trực tuyến (S26 layer, ADR-0013). Global so 003's `ClassStudentLinks` can purge a deleted HV's
 * city data (`CityService.purge`, AC-10.6) and 011's photos see who meets whom in the city (`PHOTO_VIEWERS`, V26-106).
 */
@Global()
@Module({})
export class CityModule {
  static forRoot(options: CityModuleOptions): DynamicModule {
    return {
      module: CityModule,
      imports: [
        MongooseModule.forFeature([
          { name: CITY_MESSAGE_MODEL, schema: cityMessageSchema },
          { name: CITY_BLOCK_MODEL, schema: cityBlockSchema },
          { name: CITY_RULES_MODEL, schema: cityRulesSchema },
        ]),
      ],
      controllers: [CityController, ...(options.devHelpers ? [CityDevController] : [])],
      providers: [
        CityHub,
        CityService,
        CityProfiles,
        // V26-106: an HV who sees another in the city may load that HV's profile photos (011 AC-14.2 widened)
        { provide: PHOTO_VIEWERS, useExisting: CityHub },
      ],
      exports: [CityService, PHOTO_VIEWERS],
    };
  }
}

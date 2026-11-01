import { type DynamicModule, Module } from '@nestjs/common';
import { FigureController, ProfileController, ProfileDevController } from './profile.controller.js';
import { FigureService } from './figure.service.js';
import { ProfileFaults, ProfileService } from './profile.service.js';

export interface ProfileModuleOptions {
  /** 008's module (its `ScoringService` gives Điểm xếp hạng and rank per class). */
  scoring: DynamicModule;
  /** `/api/dev/profile/*` QA helpers (development and test only). */
  devHelpers: boolean;
}

/**
 * Module 011 — Hồ sơ học viên: S10 (wall, photos, figure), S12, the GV photo viewer. Its stored data lives in the global
 * `ProfileFiguresModule` so 008 and 003 can read figures and avatars without importing this module.
 */
@Module({})
export class ProfileModule {
  static forRoot(options: ProfileModuleOptions): DynamicModule {
    return {
      module: ProfileModule,
      imports: [options.scoring],
      controllers: [
        ProfileController,
        FigureController,
        ...(options.devHelpers ? [ProfileDevController] : []),
      ],
      providers: [ProfileFaults, ProfileService, FigureService],
    };
  }
}

import {
  type DynamicModule,
  type MiddlewareConsumer,
  Module,
  type NestModule,
  RequestMethod,
} from '@nestjs/common';
import { PHOTO_LIMITS } from '@sat/shared';
import express from 'express';
import { Classmates } from './classmates.js';
import { FigureService } from './figure.service.js';
import { PhotoService } from './photo.service.js';
import {
  FigureController,
  GvPhotoController,
  NoticeController,
  PhotoController,
  ProfileController,
  ProfileDevController,
  ProfilePhotoController,
  StudentProfileController,
} from './profile.controller.js';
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
export class ProfileModule implements NestModule {
  static forRoot(options: ProfileModuleOptions): DynamicModule {
    return {
      module: ProfileModule,
      imports: [options.scoring],
      controllers: [
        ProfileController,
        FigureController,
        GvPhotoController,
        NoticeController,
        PhotoController,
        ProfilePhotoController,
        StudentProfileController,
        ...(options.devHelpers ? [ProfileDevController] : []),
      ],
      providers: [ProfileFaults, ProfileService, FigureService, Classmates, PhotoService],
    };
  }

  /** The photo upload is the raw cropped image (≤ 1 MB is checked by the service; larger bodies are 413). */
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(express.raw({ type: () => true, limit: PHOTO_LIMITS.maxUploadBytes + 64 * 1024 }))
      .forRoutes({ path: 'me/profile/photos/:kind', method: RequestMethod.POST });
  }
}

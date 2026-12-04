import { Module } from '@nestjs/common';
import { AppEventsController } from './app-events.controller.js';

/** 025 NFR-8: operational counts of the installable app (no storage, log lines only). */
@Module({ controllers: [AppEventsController] })
export class AppEventsModule {}

import { Module } from '@nestjs/common';
import { ClientEventsController } from './client-events.controller.js';

/** V26-99 P3-3: client failure reports (the 3D error screen) as log lines only — no storage. */
@Module({ controllers: [ClientEventsController] })
export class ClientEventsModule {}

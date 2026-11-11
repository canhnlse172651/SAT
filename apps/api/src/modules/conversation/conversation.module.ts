import { Module } from '@nestjs/common';
import { ConversationController } from './conversation.controller.js';
import { ConversationService } from './conversation.service.js';

/**
 * Module 022 — Giao tiếp hằng ngày (S29, S30): the HV's progress. The content is the fixed catalogue of `@sat/shared`; the
 * progress model is registered by the global `GameWalletModule` so `GamePurge` deletes it with the HV (as 021 does).
 */
@Module({
  controllers: [ConversationController],
  providers: [ConversationService],
})
export class ConversationModule {}

import { Module } from '@nestjs/common';
import { ConversationController } from './conversation.controller.js';
import { ConversationStoryService } from './conversation-story.service.js';
import { ConversationService } from './conversation.service.js';

/**
 * Module 022 — Giao tiếp hằng ngày (S29, S30, S31): the HV's progress of situations and of the restaurant story. The
 * content is the fixed catalogue of `@sat/shared`; the progress models are registered by the global `GameWalletModule` so `GamePurge` deletes it with the HV (as 021 does).
 */
@Module({
  controllers: [ConversationController],
  providers: [ConversationService, ConversationStoryService],
})
export class ConversationModule {}

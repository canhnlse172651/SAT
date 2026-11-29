import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { ConversationStoryService } from './conversation-story.service.js';
import { ConversationService } from './conversation.service.js';

/** 022 S29 / S30 / S31 for the HV; a GV gets the uniform 404 (AC-1.4, AC-12.2). */
@Roles('HV')
@Controller('conversation')
export class ConversationController {
  constructor(
    private readonly conversation: ConversationService,
    private readonly story: ConversationStoryService,
  ) {}

  @Get('progress')
  list(@CurrentUser() p: AuthPrincipal) {
    return this.conversation.list(p);
  }

  /** The run reached its last line (AC-10.1). */
  @Post('progress/:situationId')
  @HttpCode(200)
  complete(
    @CurrentUser() p: AuthPrincipal,
    @Param('situationId') situationId: string,
    @Body() body: unknown,
  ) {
    return this.conversation.complete(p, situationId, body);
  }

  /** S31: the story progress of `topic` (absent = the restaurant; AC-19.4). */
  @Get('story')
  storyProgress(@CurrentUser() p: AuthPrincipal, @Query('topic') topic?: string) {
    return this.story.get(p, typeof topic === 'string' ? topic : undefined);
  }

  /** Every story topic's progress, for the map labels (V26-61). */
  @Get('stories')
  stories(@CurrentUser() p: AuthPrincipal) {
    return this.story.list(p);
  }

  /** A stage of the story reached its last line (AC-19.2, AC-19.5). */
  @Post('story/stages')
  @HttpCode(200)
  storyStage(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.story.stage(p, body);
  }

  /** "Bắt đầu lại" drops the open run (AC-18.5). */
  @Post('story/restart')
  @HttpCode(200)
  storyRestart(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.story.restart(p, body);
  }

  @Post('events')
  @HttpCode(204)
  event(@Body() body: unknown) {
    this.conversation.event(body);
  }
}

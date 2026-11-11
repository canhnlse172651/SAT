import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { ConversationService } from './conversation.service.js';

/** 022 S29 / S30 for the HV; a GV gets the uniform 404 (AC-1.4, AC-12.2). */
@Roles('HV')
@Controller('conversation')
export class ConversationController {
  constructor(private readonly conversation: ConversationService) {}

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

  @Post('events')
  @HttpCode(204)
  event(@Body() body: unknown) {
    this.conversation.event(body);
  }
}

import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query, Sse } from '@nestjs/common';
import {
  cityBlockBodySchema,
  cityCidBodySchema,
  cityInviteBodySchema,
  cityMoveBodySchema,
  cityStreamQuerySchema,
  cityTextBodySchema,
} from '@sat/shared';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { parse } from '../../common/validation/parse.js';
import { CityHub } from './city-hub.js';
import { CityProfiles } from './city-profile.js';
import { CityService } from './city.service.js';

/**
 * V26-96 removed the 2D city, and with it the stream's `mode` parameter. A page loaded before that release (or any
 * older client) still sends `mode=3d|2d`: it is dropped here so those clients keep joining the city instead of a 400.
 */
function withoutMode(query: unknown): unknown {
  if (typeof query !== 'object' || query === null) return query;
  const { mode, ...rest } = query as Record<string, unknown>;
  void mode;
  return rest;
}

/**
 * 020 "Thành phố trực tuyến" (ADR-0013): one Server-Sent Events stream per tab + plain POSTs. HV only — a GV, another
 * workspace or a missing HV gets the uniform 404 (AC-10.3); no session = 401 (AC-10.2).
 */
@Roles('HV')
@Controller('city')
export class CityController {
  constructor(
    private readonly city: CityService,
    private readonly hub: CityHub,
    private readonly profiles: CityProfiles,
  ) {}

  /** Joins the workspace's city and streams its events (REQ-1, REQ-2, REQ-9). */
  @Sse('stream')
  stream(@CurrentUser() p: AuthPrincipal, @Query() query: unknown) {
    return this.city.stream(p, parse(cityStreamQuerySchema, withoutMode(query)));
  }

  /** Heartbeat every 3 s (AC-1.5). */
  @Post('beat')
  @HttpCode(204)
  beat(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    this.hub.beat(p.workspaceId, p.userId, parse(cityCidBodySchema, body).cid);
  }

  /** Left S26 through the app (AC-1.4). */
  @Post('leave')
  @HttpCode(204)
  leave(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    this.hub.leave(p.workspaceId, p.userId, parse(cityCidBodySchema, body).cid);
  }

  /** A walk to a target, or a stop — the path is found on the server (AC-2.1, NFR-5). */
  @Post('move')
  @HttpCode(204)
  move(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(cityMoveBodySchema, body);
    this.hub.move(p.workspaceId, p.userId, b.cid, 'to' in b ? b.to : null);
  }

  /** V26-106 (REQ-16): the "Hồ sơ" card of another HV in the caller's city; anyone else = 404 (AC-16.8). */
  @Get('players/:userId/profile')
  profile(@CurrentUser() p: AuthPrincipal, @Param('userId') userId: string) {
    return this.profiles.view(p, userId);
  }

  /** Rules acknowledgement and blocks (REQ-8). */
  @Get('me')
  me(@CurrentUser() p: AuthPrincipal) {
    return this.city.me(p);
  }

  @Post('rules')
  @HttpCode(200)
  rules(@CurrentUser() p: AuthPrincipal) {
    return this.city.acceptRules(p);
  }

  @Post('blocks')
  @HttpCode(200)
  block(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.city.block(p, parse(cityBlockBodySchema, body).userId);
  }

  @Delete('blocks/:userId')
  @HttpCode(200)
  unblock(@CurrentUser() p: AuthPrincipal, @Param('userId') userId: string) {
    return this.city.unblock(p, userId);
  }

  /** "Kênh chung" (REQ-4, REQ-5). */
  @Get('channel')
  channel(@CurrentUser() p: AuthPrincipal) {
    return this.city.channel(p);
  }

  @Post('channel')
  postChannel(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(cityTextBodySchema, body);
    return this.city.postChannel(p, b.cid, b.text);
  }

  /** Invitations (REQ-6). */
  @Post('invites')
  invite(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(cityInviteBodySchema, body);
    return this.city.invite(p, b.cid, b.to);
  }

  @Post('invites/:id/accept')
  @HttpCode(204)
  accept(@CurrentUser() p: AuthPrincipal, @Param('id') id: string, @Body() body: unknown) {
    this.hub.accept(p.workspaceId, p.userId, parse(cityCidBodySchema, body).cid, id);
  }

  @Post('invites/:id/decline')
  @HttpCode(204)
  decline(@CurrentUser() p: AuthPrincipal, @Param('id') id: string, @Body() body: unknown) {
    this.hub.decline(p.workspaceId, p.userId, parse(cityCidBodySchema, body).cid, id);
  }

  @Post('invites/:id/cancel')
  @HttpCode(204)
  cancel(@CurrentUser() p: AuthPrincipal, @Param('id') id: string, @Body() body: unknown) {
    this.hub.cancel(p.workspaceId, p.userId, parse(cityCidBodySchema, body).cid, id);
  }

  /** Private chat (REQ-7): relayed, never stored. */
  @Post('chat/messages')
  @HttpCode(200)
  chatSend(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(cityTextBodySchema, body);
    return this.city.chatSend(p, b.cid, b.text);
  }

  @Post('chat/end')
  @HttpCode(204)
  chatEnd(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    this.hub.chatEnd(p.workspaceId, p.userId, parse(cityCidBodySchema, body).cid);
  }
}

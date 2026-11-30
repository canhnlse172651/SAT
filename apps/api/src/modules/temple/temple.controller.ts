import { Body, Controller, Get, HttpCode, Post, Query, Sse } from '@nestjs/common';
import {
  templeBowBodySchema,
  templeCidBodySchema,
  templeMoveBodySchema,
  templeSitBodySchema,
  templeStreamQuerySchema,
} from '@sat/shared';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { parse } from '../../common/validation/parse.js';
import { TempleHub } from './temple-hub.js';
import { TempleLive } from './temple-live.js';
import { TempleService } from './temple.service.js';

/**
 * 024 S32 "Chùa" for the HV (REQ-1, REQ-6 – REQ-11); a GV, another workspace or a missing HV gets the uniform 404
 * (AC-1.4, AC-14.3); no session = 401 (AC-1.3).
 */
@Roles('HV')
@Controller('temple')
export class TempleController {
  constructor(
    private readonly temple: TempleService,
    private readonly live: TempleLive,
    private readonly hub: TempleHub,
  ) {}

  @Get()
  state(@CurrentUser() p: AuthPrincipal, @Query() query: Record<string, unknown>) {
    return this.temple.state(p, query);
  }

  /** "Gửi lời cầu nguyện" (REQ-7). */
  @Post('prayers')
  @HttpCode(201)
  pray(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.temple.postPrayer(p, body);
  }

  /** "Lời cầu nguyện của tôi" (AC-8.4). */
  @Get('prayers')
  mine(@CurrentUser() p: AuthPrincipal, @Query() query: unknown) {
    return this.temple.myPrayers(p, query);
  }

  /** "Xác nhận" cúng dường (REQ-10). */
  @Post('offerings')
  @HttpCode(201)
  offer(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    return this.temple.offer(p, body);
  }

  /* ---------- the live hall (REQ-11, ADR-0013 model) ---------- */

  @Sse('live/stream')
  stream(@CurrentUser() p: AuthPrincipal, @Query() query: unknown) {
    return this.live.stream(p, parse(templeStreamQuerySchema, query).tab);
  }

  @Post('live/beat')
  @HttpCode(204)
  beat(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    this.hub.beat(p.workspaceId, p.userId, parse(templeCidBodySchema, body).cid);
  }

  @Post('live/leave')
  @HttpCode(204)
  leave(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    this.hub.leave(p.workspaceId, p.userId, parse(templeCidBodySchema, body).cid);
  }

  @Post('live/move')
  @HttpCode(204)
  move(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(templeMoveBodySchema, body);
    this.hub.move(p.workspaceId, p.userId, b.cid, b.area, b.from, b.to);
  }

  @Post('live/sit')
  @HttpCode(204)
  sit(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(templeSitBodySchema, body);
    this.hub.sit(p.workspaceId, p.userId, b.cid, b.seat);
  }

  @Post('live/stand')
  @HttpCode(204)
  stand(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    this.hub.stand(p.workspaceId, p.userId, parse(templeCidBodySchema, body).cid);
  }

  @Post('live/bow')
  @HttpCode(204)
  bow(@CurrentUser() p: AuthPrincipal, @Body() body: unknown) {
    const b = parse(templeBowBodySchema, body);
    this.hub.bow(p.workspaceId, p.userId, b.cid, b.times);
  }
}

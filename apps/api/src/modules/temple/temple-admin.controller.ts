import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser, Roles } from '../../common/auth/decorators.js';
import { TempleService } from './temple.service.js';

/** 024 T29 "Lời cầu nguyện" for the GV (REQ-12, REQ-13); an HV gets the uniform 404 (AC-14.3, NFR-6). */
@Roles('GV')
@Controller('temple-prayers')
export class TempleAdminController {
  constructor(private readonly temple: TempleService) {}

  @Get()
  list(@CurrentUser() p: AuthPrincipal, @Query() query: unknown) {
    return this.temple.list(p, query);
  }

  /** "Đánh dấu đã đọc" / "Đánh dấu chưa đọc" — the only change T29 makes (AC-13.6, AC-13.7). */
  @Patch(':id')
  read(@CurrentUser() p: AuthPrincipal, @Param('id') id: string, @Body() body: unknown) {
    return this.temple.markRead(p, id, body);
  }
}

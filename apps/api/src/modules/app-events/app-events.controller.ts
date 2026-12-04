import { Body, Controller, HttpCode, Logger, Post } from '@nestjs/common';
import { appEventSchema } from '@sat/shared';
import { Public } from '../../common/auth/decorators.js';
import { parse } from '../../common/validation/parse.js';

/**
 * 025 NFR-8: launches (installed app / browser, platform, build version), install prompt outcomes and iPhone / iPad guide
 * openings, counted from the logs. Public because launches happen before sign-in (A01); the strict enum schema keeps
 * free text (names, emails) out, and the global Origin rule keeps other sites from posting.
 */
@Public()
@Controller('app-events')
export class AppEventsController {
  private readonly log = new Logger('app-events');

  @Post()
  @HttpCode(204)
  record(@Body() body: unknown): void {
    const event = parse(appEventSchema, body);
    this.log.log({ action: 'app.event', ...event });
  }
}

import { Body, Controller, HttpCode, Inject, Logger, Post } from '@nestjs/common';
import { ERROR_CODES, clientEventSchema } from '@sat/shared';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CurrentUser } from '../../common/auth/decorators.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';
import { parse } from '../../common/validation/parse.js';
import { AppError } from '../../errors.js';

/** At most this many events per session and minute (a broken page must not flood the logs). */
const LIMIT = 20;
const WINDOW_MS = 60_000;
/** Sessions remembered at most before the stale windows are dropped (memory bound). */
const MAX_SESSIONS = 5_000;

/**
 * V26-99 P3-3: client-side failures worth counting — today the "Không tải được hình 3D" screen of the Giải trí area (its
 * screen, reason and device class). Signed-in GV and HV (the global guard; the Origin rule applies), validated by a strict
 * schema that admits no free text, rate-limited per session, and written as one structured log line only — nothing is
 * stored. `requestId`, `userId` and `workspaceId` are attached to the line by the logger.
 */
@Controller('client-events')
export class ClientEventsController {
  private readonly log = new Logger('client-events');
  private readonly windows = new Map<string, { start: number; count: number }>();

  constructor(@Inject(CLOCK) private readonly clock: Clock) {}

  @Post()
  @HttpCode(204)
  record(@CurrentUser() user: AuthPrincipal, @Body() body: unknown): void {
    const { kind, ...fields } = parse(clientEventSchema, body);
    this.count(user.sessionId);
    this.log.log({ action: `client.${kind}`, ...fields });
  }

  private count(sessionId: string): void {
    const now = this.clock.now().getTime();
    if (this.windows.size >= MAX_SESSIONS)
      for (const [id, w] of this.windows) if (now - w.start >= WINDOW_MS) this.windows.delete(id);
    const w = this.windows.get(sessionId);
    if (!w || now - w.start >= WINDOW_MS) {
      this.windows.set(sessionId, { start: now, count: 1 });
      return;
    }
    if (w.count >= LIMIT)
      throw new AppError(429, ERROR_CODES.RATE_LIMITED, 'Quá nhiều sự kiện, hãy thử lại sau.');
    w.count++;
  }
}

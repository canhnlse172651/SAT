import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { type ExerciseSetContent, mapSetImages } from '@sat/shared';
import type { AuthPrincipal } from '../../common/auth/auth.types.js';
import { CLOCK, type Clock } from '../../common/ports/index.js';

const LINK_TTL_MS = 60 * 60_000;
/** Per process: links die with a restart, like 004's step links. */
const LINK_KEY = randomBytes(32);

/**
 * Question and option images reach an HV only through short-lived links signed for that HV and set (AC-8.9, AC-3.4;
 * 004 NFR-6: lesson media are never served to an HV by id). `base` is the set's learner path, e.g.
 * `/api/learn/classes/<class>/sets/<set>`; the images are served under `<base>/files/<fileId>`.
 */
@Injectable()
export class SetImageLinks {
  constructor(@Inject(CLOCK) private readonly clock: Clock) {}

  private signature(userId: string, base: string, fileId: string, exp: number): string {
    return createHmac('sha256', LINK_KEY)
      .update(`${userId}|${base}|${fileId}|${exp}`)
      .digest('base64url');
  }

  /** The content with a signed `url` on every image (stem, option, column B, distractor, reading sub-question). */
  sign(p: AuthPrincipal, base: string, content: ExerciseSetContent): ExerciseSetContent {
    const exp = this.clock.now().getTime() + LINK_TTL_MS;
    return mapSetImages(content, (ref) =>
      ref
        ? {
            ...ref,
            url: `${base}/files/${ref.id}?exp=${exp}&sig=${this.signature(p.userId, base, ref.id, exp)}`,
          }
        : ref,
    );
  }

  /** True when the link was signed for this HV, set and file and has not expired. */
  verify(p: AuthPrincipal, base: string, fileId: string, exp: number, sig: string): boolean {
    const expected = Buffer.from(this.signature(p.userId, base, fileId, exp));
    const given = Buffer.from(sig);
    return (
      expected.length === given.length &&
      timingSafeEqual(expected, given) &&
      exp >= this.clock.now().getTime()
    );
  }
}

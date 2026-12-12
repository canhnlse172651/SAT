import { z } from 'zod';

/** How SAT is running (025 NFR-8): opened from the installed app's icon, or in a browser tab. */
export const APP_RUN_MODES = ['standalone', 'browser'] as const;
export type AppRunMode = (typeof APP_RUN_MODES)[number];

/** Coarse platform families only — never a full user agent. */
export const APP_PLATFORMS = ['android', 'ios', 'windows', 'mac', 'linux', 'other'] as const;
export type AppPlatform = (typeof APP_PLATFORMS)[number];

export const INSTALL_OUTCOMES = ['accepted', 'dismissed', 'failed'] as const;

const platform = z.enum(APP_PLATFORMS);
/** Build id (e.g. an ISO minute or a commit sha): short, no spaces, so no personal text fits in it. */
const version = z.string().regex(/^[\w.:-]{1,40}$/);

/**
 * `POST /api/app-events` (025 NFR-8): counts of launches by mode / platform / version, install prompt outcomes and
 * iPhone / iPad guide openings. Strict objects with enums only: nothing a user typed can reach the logs.
 */
export const appEventSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('launch'), mode: z.enum(APP_RUN_MODES), platform, version }),
  z.strictObject({
    kind: z.literal('install-prompt'),
    outcome: z.enum(INSTALL_OUTCOMES),
    platform,
    version,
  }),
  z.strictObject({ kind: z.literal('ios-guide'), platform, version }),
]);
export type AppEvent = z.infer<typeof appEventSchema>;

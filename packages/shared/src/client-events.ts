import { z } from 'zod';

/**
 * Why a Giải trí screen's 3D could not run (V26-99 P3-3): no WebGL, its lazy 3D code could not be loaded, the WebGL
 * context was lost and not restored within 3 s, or the scene threw while it was being built.
 */
export const SCENE3D_FAILURES = ['noWebGL', 'chunk', 'contextLost', 'init'] as const;
export type Scene3DFailure = (typeof SCENE3D_FAILURES)[number];

/**
 * `POST /api/client-events` (V26-99 P3-3): the "Không tải được hình 3D" screen reports once per showing — the screen id,
 * the reason and the device class (pixel ratio, window size, touch, a short "browser OS version" such as
 * "Safari iOS 17"). Strict objects, a screen id pattern and a short ASCII browser label: no full user agent and nothing a
 * user typed can reach the logs.
 */
export const clientEventSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('scene3dError'),
    screen: z.string().regex(/^[A-Z]\d{2,3}$/),
    reason: z.enum(SCENE3D_FAILURES),
    dpr: z.number().gt(0).max(10),
    width: z.number().int().min(0).max(20_000),
    height: z.number().int().min(0).max(20_000),
    coarse: z.boolean(),
    ua: z.string().regex(/^[A-Za-z0-9 .]{1,40}$/),
  }),
]);
export type ClientEvent = z.infer<typeof clientEventSchema>;

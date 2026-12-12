// Accessibility helpers of the 020 QA scripts (copied from 019 / 023): axe-core from the CDN, WCAG contrast. Not a test file.
import type { Page } from '@playwright/test';

const AXE = 'https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js';

/** axe-core WCAG 2.x A / AA rules on the page (or inside `selector`): the violations (id + nodes). */
let axeSource: string | undefined;
export async function axe(page: Page, selector?: string): Promise<string[]> {
  // S26 has a CSP (script-src 'self'): axe is fetched here and evaluated through the DevTools protocol, which CSP does not block
  if (!(await page.evaluate(() => 'axe' in window))) {
    axeSource ??= await (await fetch(AXE)).text();
    await page.evaluate(axeSource);
  }
  return page.evaluate(async (sel) => {
    const w = window as unknown as {
      axe: { run: (c: unknown, o: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> };
    };
    const r = await w.axe.run(sel ? { include: [[sel]] } : document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    return r.violations.map((v) => `${v.id} ×${v.nodes.length} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`);
  }, selector ?? null);
}

const nums = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);

/** The colour of a translucent layer `layer` (rgba) over an opaque `under` (rgb). */
export function over(layer: string, under: string): string {
  const [lr = 0, lg = 0, lb = 0, la = 1] = nums(layer);
  const [ur = 0, ug = 0, ub = 0] = nums(under);
  return `rgb(${lr * la + ur * (1 - la)}, ${lg * la + ug * (1 - la)}, ${lb * la + ub * (1 - la)})`;
}

/** WCAG contrast ratio of `fg` (composited when translucent) on the opaque `bg`. */
export function contrast(fg: string, bg: string): number {
  const solid = over(fg, bg);
  const lum = (c: string) => {
    const [r = 0, g = 0, b = 0] = nums(c).map((v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const l1 = lum(solid);
  const l2 = lum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

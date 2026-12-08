let enabled: boolean | null = null;
let lean: boolean | null = null;

function query(): string | null {
  try {
    return typeof location !== 'undefined' ? new URLSearchParams(location.search).get('qa') : null;
  } catch {
    return null;
  }
}

/**
 * V26-99: whether the 3D screens publish their `data-*` QA hooks (`data-village`, `data-city`, …). Computing them costs
 * CPU every frame (bounding boxes, projections, JSON), so real users of the production build never pay for them: they
 * are on under browser automation (Playwright sets `navigator.webdriver`), with `?qa=1` (or `?qa=lean`) in the address,
 * and in unit tests. Decided once per page load.
 */
export function qaHooksEnabled(): boolean {
  if (enabled !== null) return enabled;
  let on = import.meta.env.MODE === 'test';
  try {
    if (!on && typeof navigator !== 'undefined' && navigator.webdriver === true) on = true;
  } catch {
    // a sandboxed page without navigator keeps the hooks off
  }
  if (!on) {
    const q = query();
    on = q === '1' || q === 'lean';
  }
  enabled = on;
  return on;
}

/**
 * The performance harness (`tests/perf`) measures the screens as users get them: it flags the page
 * (`window.__satQaLean = true` in an init script, or `?qa=lean`) so the hooks only carry the state it reads (scene,
 * player, walking …) and skip the costly per-place projections the QA scripts need. Decided once per page load.
 */
export function qaHooksLean(): boolean {
  if (lean !== null) return lean;
  let on = false;
  if (qaHooksEnabled()) {
    try {
      on = (globalThis as { __satQaLean?: unknown }).__satQaLean === true;
    } catch {
      on = false;
    }
    if (!on) on = query() === 'lean';
  }
  lean = on;
  return on;
}

/** Tests only: forget the cached decisions. */
export function resetQaHooksForTest(): void {
  enabled = null;
  lean = null;
}

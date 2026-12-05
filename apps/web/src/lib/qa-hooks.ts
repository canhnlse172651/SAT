let enabled: boolean | null = null;

/**
 * V26-99: whether the 3D screens publish their `data-*` QA hooks (`data-village`, `data-city`, …). Computing them costs
 * CPU every frame (bounding boxes, projections, JSON), so real users of the production build never pay for them: they
 * are on under browser automation (Playwright sets `navigator.webdriver`), with `?qa=1` in the address, and in unit tests.
 * Decided once per page load.
 */
export function qaHooksEnabled(): boolean {
  if (enabled !== null) return enabled;
  let on = import.meta.env.MODE === 'test';
  try {
    if (!on && typeof navigator !== 'undefined' && navigator.webdriver === true) on = true;
    if (!on && typeof location !== 'undefined')
      on = new URLSearchParams(location.search).get('qa') === '1';
  } catch {
    // a sandboxed page without navigator / location keeps the hooks off
  }
  enabled = on;
  return on;
}

/** Tests only: forget the cached decision. */
export function resetQaHooksForTest(): void {
  enabled = null;
}

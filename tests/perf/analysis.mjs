// Pure parts of the perf harness: frame statistics, budget comparison, summary text. No I/O, no browser.

/** @param {number[]} values */
export function mean(values) {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

/** Nearest-rank style percentile of an ascending list (index floor(q * n), clamped). */
export function percentile(sorted, q) {
  if (!sorted.length) return null;
  return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? null;
}

const round = (v, d = 1) => +v.toFixed(d);

/** Frame durations in ms (rAF deltas). Junk (<= 0 or >= 5 s, e.g. a hidden tab) is ignored; p5 fps = 1000 / p95 frame time. */
export function frameStats(frameMs) {
  const f = frameMs.filter((x) => x > 0 && x < 5000);
  const sorted = [...f].sort((a, b) => a - b);
  const total = f.reduce((a, b) => a + b, 0);
  const p95 = percentile(sorted, 0.95);
  return {
    frames: f.length,
    fpsMean: f.length ? round((1000 * f.length) / total) : 0,
    fpsP5: p95 ? round(1000 / p95) : null,
    p95ms: round(p95 ?? 0),
    jank100: f.filter((x) => x > 100).length,
  };
}

/** Bounds of a profile for a screen: the profile's `default` entry, overridden metric by metric by the screen's own. */
export function boundsFor(budgets, profile, screen) {
  const p = budgets.profiles?.[profile];
  if (!p) return {};
  return { ...(p['default'] ?? {}), ...(p[screen] ?? {}) };
}

export function checkBound(value, bound) {
  if (value === null || value === undefined || Number.isNaN(value)) return 'SKIP';
  if (bound.min !== undefined && value < bound.min) return 'WARN';
  if (bound.max !== undefined && value > bound.max) return 'WARN';
  return 'PASS';
}

/** measured: { screen: { metric: number } } → one result per budgeted metric of every measured screen. */
export function compareBudgets(budgets, profile, measured) {
  const out = [];
  for (const [screen, metrics] of Object.entries(measured)) {
    for (const [metric, bound] of Object.entries(boundsFor(budgets, profile, screen))) {
      if (!(metric in metrics)) continue;
      const value = metrics[metric] ?? null;
      out.push({ screen, metric, value, bound, status: checkBound(value, bound) });
    }
  }
  return out;
}

export const hasFailure = (results) => results.some((r) => r.status === 'WARN');

const dec = (v, d = 1) =>
  v === null || v === undefined ? '–' : round(v, d).toString().replace('.', ',');
const sec = (ms) => (ms === null || ms === undefined ? '–' : `${dec(ms / 1000)} s`);
const k = (n) =>
  n === null || n === undefined ? '–' : n >= 1000 ? `${Math.round(n / 1000)}k` : String(n);
const boundText = (b) =>
  [b.min !== undefined ? `≥ ${dec(b.min)}` : '', b.max !== undefined ? `≤ ${dec(b.max)}` : '']
    .filter(Boolean)
    .join(' ');

export function formatSummary({ profile, stamp, gpu, screens, results, suites }) {
  const L = [`# Perf run ${stamp} · ${profile}`, ''];
  if (gpu) L.push(`GPU: ${gpu}`, '');
  const ids = Object.keys(screens);
  if (ids.length) {
    L.push(
      '| Screen | 3D ready | Longest long task | FPS (mean / p5) | Frames > 100 ms | Draws / triangles | Heap end |',
      '|--------|----------|-------------------|-----------------|-----------------|-------------------|----------|',
    );
    for (const id of ids) {
      const s = screens[id] ?? {};
      L.push(
        `| ${id} | ${sec(s['readyMs'])} | ${s['longTaskMax'] === undefined ? '–' : `${dec(s['longTaskMax'] / 1000)} s`} | ${dec(s['fpsMean'])} / ${dec(s['fpsP5'])} | ${s['jank100'] ?? '–'} | ${s['draws'] ?? '–'} / ${k(s['tris'])} | ${s['heapEndMB'] === undefined ? '–' : `${dec(s['heapEndMB'])} MB`} |`,
      );
    }
    L.push('');
  }
  if (suites && Object.keys(suites).length) {
    L.push('## Other suites', '');
    for (const [name, data] of Object.entries(suites))
      if (name !== 'warm') L.push(`- **${name}**: \`${JSON.stringify(data)}\``);
    L.push('');
    if (suites['warm']) L.push(...formatWarm(suites['warm']), '');
  }
  L.push('## Budgets', '');
  if (!results.length) L.push('No budgeted metric measured.');
  else {
    L.push('| Screen | Metric | Value | Budget | |', '|--------|--------|-------|--------|---|');
    for (const r of results)
      L.push(
        `| ${r.screen} | ${r.metric} | ${dec(r.value, 2)} | ${boundText(r.bound)} | ${r.status} |`,
      );
    const warn = results.filter((r) => r.status === 'WARN').length;
    L.push('', `${results.length - warn} within budget, ${warn} WARN.`);
  }
  return L.join('\n') + '\n';
}

const kbTotal = (kb) =>
  kb ? Math.round(Object.values(kb).reduce((a, b) => a + (Number(b) || 0), 0)) : null;

/** Cold vs warm (second visit, HTTP cache filled) table of the warm suite. */
export function formatWarm(rows) {
  const L = [
    '### Warm loads (second visit, HTTP cache warm)',
    '',
    '| Screen | Cold ready | Warm ready | Cold KB | Warm KB | Warm requests from cache | Warm longest task |',
    '|--------|------------|------------|---------|---------|--------------------------|-------------------|',
  ];
  for (const [id, r] of Object.entries(rows)) {
    if (r.error) {
      L.push(`| ${id} | error: ${r.error.slice(0, 80)} | | | | | |`);
      continue;
    }
    L.push(
      `| ${id} | ${sec(r.cold.readyMs)} | ${sec(r.warm.readyMs)} | ${kbTotal(r.cold.kb) ?? '–'} | ${kbTotal(r.warm.kb) ?? '–'} | ${r.warm.cached ?? '–'} / ${r.warm.requests ?? '–'} | ${sec(r.warm.longTaskMax)} |`,
    );
  }
  return L;
}

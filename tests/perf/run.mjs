// Perf harness runner: node tests/perf/run.mjs --profile mid --screens S26,S31 --suite load,steady,back [--port 4230] [--strict]
// Starts its own hermetic server (tests/e2e/server.mjs), writes docs/perf/runs/<stamp>-<profile>/{results.json,summary.md}.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareBudgets, formatSummary, hasFailure } from './analysis.mjs';
import { PROFILES, launch, startServer, stopServer } from './lib.mjs';
import { SCREENS, runScreen } from './screens.mjs';
import { backSuite, leakSuite, robustSuite, sseSuite, warmSuite } from './suites.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SUITES = ['load', 'steady', 'back', 'leak', 'robust', 'sse', 'warm'];

function parseArgs(argv) {
  const o = {
    profile: 'desk1',
    screens: Object.keys(SCREENS),
    suite: ['load', 'steady', 'back'],
    port: 4230,
    strict: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const v = () => argv[++i] ?? '';
    if (a === '--profile') o.profile = v();
    else if (a === '--screens') o.screens = v().split(',').filter(Boolean);
    else if (a === '--suite') o.suite = v().split(',').filter(Boolean);
    else if (a === '--port') o.port = Number(v());
    else if (a === '--strict') o.strict = true;
    else if (a === '--help' || a === '-h') o.help = true;
    else throw new Error(`unknown option ${a}`);
  }
  if (!PROFILES[o.profile])
    throw new Error(`--profile must be one of ${Object.keys(PROFILES).join(', ')}`);
  for (const s of o.screens)
    if (!SCREENS[s])
      throw new Error(`--screens: unknown ${s} (known: ${Object.keys(SCREENS).join(', ')})`);
  for (const s of o.suite)
    if (!SUITES.includes(s)) throw new Error(`--suite: unknown ${s} (known: ${SUITES.join(', ')})`);
  if (!Number.isInteger(o.port) || o.port < 1) throw new Error('--port must be a number');
  return o;
}

const pad = (n) => String(n).padStart(2, '0');
const stampNow = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
};

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help) {
    console.log(
      'node tests/perf/run.mjs --profile desk1|desk2|mid|low --screens S26,S31 --suite load,steady,back,leak,robust,sse,warm [--port 4230] [--strict]',
    );
    return 0;
  }
  const budgets = JSON.parse(readFileSync(join(root, 'tests/perf/budgets.json'), 'utf8'));
  const stamp = stampNow();
  const dir = join(root, 'docs/perf/runs', `${stamp}-${o.profile}`);
  mkdirSync(dir, { recursive: true });

  const measureLoad = o.suite.includes('load');
  const interact = o.suite.includes('steady');
  const screens = {};
  const measured = {};
  const suites = {};
  let gpu;
  await startServer(o.port, root);
  const browser = await launch();
  try {
    if (measureLoad || interact) {
      for (const id of o.screens) {
        console.log(`[perf] ${o.profile} ${id} …`);
        const r = await runScreen(browser, o.profile, id, { measureLoad, interact, dir });
        screens[id] = r;
        gpu ??= r.gpu;
        const m = (measured[id] = {});
        if (measureLoad && !r.error) {
          m['readyMs'] = r.readyMs;
          m['fcpMs'] = r.load?.fcp ?? null;
        }
        if (r.steady) {
          m['fpsMean'] = r.steady.fpsMean;
          m['fpsP5'] = r.steady.fpsP5;
          m['jank100'] = r.steady.jank100;
          m['draws'] = r.steady.drawCallsMedian;
          m['tris'] = r.steady.trianglesMedian;
        }
        m['longTaskMax'] = Math.max(r.load?.longTaskMaxLoad ?? 0, r.steady?.longTaskMax ?? 0);
        if (r.heapEnd) m['heapEndMB'] = r.heapEnd.usedMB;
        if (r.error) console.log(`[perf] ${id} failed: ${r.error}`);
      }
    }
    const runners = {
      back: backSuite,
      leak: leakSuite,
      robust: robustSuite,
      sse: sseSuite,
      warm: (b, p, d) => warmSuite(b, p, d, o.screens),
    };
    for (const name of ['back', 'leak', 'robust', 'sse', 'warm']) {
      if (!o.suite.includes(name)) continue;
      console.log(`[perf] ${o.profile} suite ${name} …`);
      try {
        const r = await runners[name](browser, o.profile, dir);
        suites[name] = r.data;
        for (const [screen, metrics] of Object.entries(r.metrics))
          measured[screen] = { ...measured[screen], ...metrics };
      } catch (e) {
        suites[name] = { error: e.message.slice(0, 300) };
        console.log(`[perf] suite ${name} failed: ${e.message}`);
      }
    }
  } finally {
    await browser.close().catch(() => {});
    stopServer();
  }

  const results = compareBudgets(budgets, o.profile, measured);
  const run = {
    profile: o.profile,
    stamp,
    gpu,
    options: { screens: o.screens, suite: o.suite },
    screens: measured,
    results,
    suites,
  };
  writeFileSync(join(dir, 'results.json'), JSON.stringify({ ...run, raw: screens }, null, 1));
  const summary = formatSummary({
    ...run,
    suites: Object.fromEntries(
      Object.entries(suites).filter(([n]) => n !== 'leak' && n !== 'robust'),
    ),
  });
  writeFileSync(join(dir, 'summary.md'), summary);
  console.log(summary);
  console.log(`[perf] written to ${dir}`);
  const failed = hasFailure(results);
  return o.strict && failed ? 1 : 0;
}

main().then(
  (code) => process.exit(code),
  (e) => {
    stopServer();
    console.error(`[perf] ${e.message}`);
    process.exit(2);
  },
);

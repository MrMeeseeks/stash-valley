// Headless bot test for both games (the bible's "100-game bot test", no browser needed).
// Usage: node tools/qa.js [gamesPerStyle=15]
// Loads each built HTML file, runs its script with a tiny stand-in for the browser,
// calls the game's own SV.botRun(), and fails (exit 1) on any error or broken result.
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const N = Math.max(1, Math.min(50, parseInt(process.argv[2] || '15', 10) || 15));

function stub(label) {
  const store = Object.create(null);
  const fn = function () {};
  return new Proxy(fn, {
    get(t, k) {
      if (k in store) return store[k];
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return undefined;
      if (k === 'length' || k === 'width' || k === 'height' || k === 'left' || k === 'top') return 0;
      if (k === 'style' || k === 'classList' || k === 'dataset') return (store[k] = stub(label + '.' + String(k)));
      return stub(label + '.' + String(k));
    },
    set(t, k, v) { store[k] = v; return true; },
    apply() { return stub(label + '()'); },
  });
}
function makeEnv() {
  const mem = new Map();
  const doc = stub('document');
  const env = {
    console, Math, JSON, Date, Promise, Map, Set, Array, Object, String, Number, Boolean, Symbol, Proxy, Reflect,
    Int32Array, Uint8Array, Float64Array, Error, TypeError, RangeError, Intl, isFinite, isNaN, parseInt, parseFloat,
    performance: { now: () => Number(process.hrtime.bigint() / 1000n) / 1000 },
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    requestAnimationFrame: () => 0, matchMedia: () => ({ matches: false }),
    devicePixelRatio: 1, innerWidth: 1280, innerHeight: 800,
    localStorage: { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k), clear: () => mem.clear() },
    navigator: { userAgent: 'qa' }, document: doc, addEventListener: () => {}, removeEventListener: () => {},
  };
  env.window = env; env.self = env; env.globalThis = env;
  return env;
}
function runGame(file) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const m = html.match(/<script>([\s\S]*)<\/script>/);
  if (!m) throw new Error('no <script> in ' + file);
  const env = makeEnv();
  vm.createContext(env);
  vm.runInContext(m[1], env, { filename: file, timeout: 20000 });
  const SV = env.SV;
  if (!SV || typeof SV.botRun !== 'function') throw new Error('game did not boot (no SV.botRun)');
  const t0 = Date.now();
  const r = SV.botRun(N);
  return { file, ms: Date.now() - t0, r, pageErrs: (SV.ERRS || []).slice(0, 5) };
}
let failed = false;
for (const file of ['stash-valley.html', 'stash-valley-rpg.html']) {
  let out;
  try { out = runGame(file); } catch (e) { console.log(`FAIL ${file}: ${e.message}`); failed = true; continue; }
  const { r, pageErrs, ms } = out;
  const problems = [];
  if (r.errors && r.errors.length) problems.push(...r.errors.slice(0, 5).map(e => 'bot error: ' + e));
  if (pageErrs.length) problems.push(...pageErrs.map(e => 'page error: ' + e));
  for (const s of r.summary) {
    const ended = (s.endOther || 0) + (s.endOneMoreYear || 0) + (s.endBuilding || 0);
    if (s.games !== N) problems.push(`${s.style}: ran ${s.games} of ${N} games`);
    if (ended !== s.games) problems.push(`${s.style}: ${s.games - ended} game(s) never reached an ending`);
  }
  console.log(`${problems.length ? 'FAIL' : 'PASS'} ${file} (${N} games x ${r.summary.length} styles, ${ms} ms)`);
  for (const s of r.summary) console.log(`  ${s.style.padEnd(8)} endings ${s.endOther}/${s.endOneMoreYear}/${s.endBuilding}  freedom ${s.avgFreedom}  fear ${s.avgFear}  stories ${s.stories}`);
  for (const p of problems) console.log('  PROBLEM ' + p);
  if (problems.length) failed = true;
}
process.exit(failed ? 1 : 0);

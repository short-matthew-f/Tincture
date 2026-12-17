// Authoring tool (not loaded by the page): runs narrowSurvey (narrow.mjs) over
// every painting's stored solution and writes a CSV plus a summary by chapter
// and by target. Run from the repo root:
//   node proto/lift/survey-narrow.mjs out.csv          (all paintings)
//   ONLY=fox,owl node proto/lift/survey-narrow.mjs out.csv
// CAP (default 3000) is the node cap per searched position; unknown outcomes
// (cap reached) are retried once at RETRY (default 20000) before they count as
// "not proved good". Deterministic. Uses up to WORKERS threads (default 8).
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { LEVELS, LEVEL_DEFS, CHAPTERS } from './levels.js';
import { narrowSurvey, nearPairs } from './narrow.mjs';

const CAP = +(process.env.CAP || 3000), RETRY = +(process.env.RETRY || 20000);

if (!isMainThread) {
  parentPort.on('message', (idx) => {
    const L = LEVELS[idx];
    const t0 = Date.now();
    const r = narrowSurvey(L, L.solution, { cap: CAP, retry: RETRY });
    parentPort.postMessage({ idx, r, ms: Date.now() - t0 });
  });
} else {
  const out = process.argv[2] || 'narrow.csv';
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
  const todo = LEVELS.map((L, i) => i).filter((i) => !only || only.includes(LEVELS[i].id));
  const res = new Map();
  await new Promise((resolve, reject) => {
    let next = 0;
    const n = Math.min(todo.length, +(process.env.WORKERS || Math.min(8, availableParallelism())));
    let live = n;
    for (let w = 0; w < n; w++) {
      const worker = new Worker(new URL(import.meta.url));
      const feed = () => { if (next >= todo.length) { worker.terminate(); if (--live === 0) resolve(); return; } worker.postMessage(todo[next++]); };
      worker.on('message', ({ idx, r, ms }) => { res.set(idx, r); if (res.size % 50 === 0) console.error(`${res.size}/${todo.length}`); void ms; feed(); });
      worker.on('error', reject);
      feed();
    }
  });
  const head = ['idx', 'id', 'chapter', 'ch', 'slot', 'size', 'target', 'casual', 'moves', 'trapSteps', 'parks', 'decisions', 'forced', 'forcedFrac', 'longestForced', 'firstGood', 'bits', 'unknown', 'laneDecisions', 'laneForced', 'laneForcedLoose', 'laneForcedFrac', 'longestLaneForced', 'laneGood', 'laneDead', 'laneUnknown', 'trapRate', 'traps', 'silent', 'silentDepth', 'silentDeep', 'timingAll', 'timing', 'twin', 'nearHue', 'critical', 'nearPairs'];
  const rows = [head.join(',')];
  for (const i of todo) {
    const L = LEVELS[i], d = LEVEL_DEFS[i], r = res.get(i);
    const ci = CHAPTERS.findIndex((c) => c.id === L.chapter);
    rows.push([i, L.id, L.chapter, ci + 1, i - CHAPTERS[ci].from, `${L.W}x${L.H}`, d.gen ? d.gen.target : '', L.stats.casual, L.stats.moves, L.stats.trapSteps, L.stats.parks,
      r.decisions, r.forced, r.forcedFrac.toFixed(3), r.longestForced, r.firstGood, r.bits.toFixed(1), r.unknown, r.laneDecisions, r.laneForced, r.laneForcedLoose, r.laneForcedFrac.toFixed(3), r.longestLaneForced, r.laneGood, r.laneDead, r.laneUnknown, r.trapRate.toFixed(3), r.traps, r.silent, r.silentDepth, r.silentDeep, r.timingAll, r.timing, r.twin, r.nearHue, r.critical, nearPairs(L).join(' ')].join(','));
  }
  writeFileSync(out, rows.join('\n') + '\n');
  console.error(`wrote ${out}`);
}

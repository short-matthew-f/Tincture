// Authoring tool (not loaded by the page): how NARROW a painting's play is.
// Matthew (2026-12): "some of the images seem to have only one solution path
// and the game isn't precise enough for that to be easy to see." trapSurvey
// counts steps that have a dead alternative; this counts the other side: at
// each step of the stored solution, how many of the distinct things she could
// do still leave a clear picture.
//
// narrowSurvey(L, solution, { cap }) walks the stored solution. At every step:
//   outcomes  = distinct positions the legal moves lead to (two lanes with the
//               same front jar are one choice, not two)
//   good      = outcomes a search proves still clear (solve ok within `cap`)
//   dead      = outcomes the search proves lost (pruned search exhausted, as
//               trapSurvey); the rest are unknown (cap reached, then `retry`)
// and returns
//   steps, decisions (steps with 2+ outcomes), forced (decisions with exactly
//   one good outcome: the one move that keeps the painting clearable),
//   forcedFrac = forced / decisions, longestForced (forced steps in a row,
//   counting only decisions), firstGood (good first moves), bits = log2 of the
//   product of good outcomes along the line (a rough count of solution lines),
//   and two "can she see it" measures over the forced steps:
//   timing   = forced steps whose right move lifts differently with the train
//              in reverse order (the step hinges on which jar reaches a column
//              first); timingAll counts it over every step
//   twin     = forced steps where a dead alternative puts on a jar of the SAME
//              color(s) as the right one (only capacity or what waits behind
//              it in the lane tells them apart)
//   nearHue  = forced steps where a dead alternative's jar color is within
//              NEAR_DE (OKLab ΔE x100) of the right jar's color, but not equal
//   critical = forced steps whose right move is NOT timing, twin or nearHue:
//              the clean, readable decisions.
import {
  newState, legalMoves, apply, stage, settle, solve, stateKey, decodeMove, frontUnit, jarColors, canLift, verdict, guessMove,
} from './rules.js';
import { PALETTE } from './palette.js';

export const NEAR_DE = 7;

// OKLab ΔE x 100 between two palette letters (same math as src/color.js).
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
function lab(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = lin((n >> 16 & 255) / 255), g = lin((n >> 8 & 255) / 255), b = lin((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const LAB = Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [k, lab(v.hex)]));
export const deltaE = (a, b) => Math.hypot(LAB[a][0] - LAB[b][0], LAB[a][1] - LAB[b][1], LAB[a][2] - LAB[b][2]) * 100;

// The jars a move puts on the belt (or brings back from the bench); [] for a park.
function jarsOf(L, s, m) {
  if (m.t === 'place') return frontUnit(L, s, m.i);
  if (m.t === 'unpark') return [s.bench[m.i]];
  return [];
}
const colorSet = (jars) => [...new Set(jars.flatMap(jarColors))].sort().join('');

// Does this move's belt run depend on the train order? Compare the real run
// (oldest jar in front) with the same jars in reverse order. (Putting only the
// new jar in front never changes a run: older jars have already lifted all they
// can see, so the train order matters only between jars already waiting.)
function timingSensitive(L, s, m) {
  if (m.t === 'park') return false;
  const t = stage(L, s, m);
  if (t.belt.length < 2) return false;
  const a = settle(L, t).state, b = settle(L, { ...t, belt: t.belt.slice().reverse() }).state;
  if (a.h.join('.') !== b.h.join('.')) return true;
  const fills = (x) => [...x.belt, ...x.shelf].map((j) => `${j.id}:${j.n ?? j.cap}:${j.n2 ?? ''}`).sort().join(',');
  return fills(a) !== fills(b);
}

export function narrowSurvey(L, solution, { cap = 3000, retry = 0, depthMoves = 12 } = {}) {
  const moves = (typeof solution === 'string' ? solution.split(/\s+/).filter(Boolean) : solution).map(decodeMove);
  let s = newState(L);
  const out = {
    steps: moves.length, decisions: 0, forced: 0, longestForced: 0, firstGood: 0, bits: 0, unknown: 0,
    laneDecisions: 0, laneForced: 0, laneForcedLoose: 0, longestLaneForced: 0, laneGood: 0, laneDead: 0, laneUnknown: 0,
    traps: 0, silent: 0, silentDepth: 0, silentDeep: 0,
    timingAll: 0, timing: 0, twin: 0, nearHue: 0, critical: 0, forcedAt: [],
  };
  let run = 0, laneRun = 0;
  const lifts = (m, st) => (m.t === 'place' ? frontUnit(L, st, m.i).some((j) => canLift(L, st, j)) : m.t === 'unpark' ? canLift(L, st, st.bench[m.i]) : false);
  moves.forEach((want, step) => {
    const groups = new Map();
    for (const m of legalMoves(L, s)) {
      const ns = apply(L, s, m).state;
      const key = stateKey(ns);
      if (!groups.has(key)) groups.set(key, { m, ns, right: false, bring: m.t === 'place' || (m.t === 'unpark' && lifts(m, s)) });
      const g = groups.get(key);
      if (m.t === want.t && m.i === want.i) g.right = true;
      if (m.t === 'place' || (m.t === 'unpark' && lifts(m, s))) g.bring = true;
    }
    for (const g of groups.values()) {
      if (g.right) { g.v = 'good'; continue; }
      let r = solve(L, g.ns, { cap });
      if (!r.ok && !r.exhausted && retry > cap) r = solve(L, g.ns, { cap: retry });
      g.v = r.ok ? 'good' : r.exhausted ? 'dead' : 'unknown';
    }
    const all = [...groups.values()];
    const good = all.filter((g) => g.v === 'good').length;
    out.unknown += all.filter((g) => g.v === 'unknown').length;
    const deadMoves = all.filter((g) => g.v === 'dead').map((g) => g.m);
    if (step === 0) out.firstGood = good;
    out.bits += Math.log2(Math.max(1, good));
    if (timingSensitive(L, s, want)) out.timingAll++;
    // All moves: parks with bench room count as choices.
    if (groups.size >= 2) {
      out.decisions++;
      if (good === 1) { out.forced++; run++; out.longestForced = Math.max(out.longestForced, run); } else run = 0;
    }
    // Move class "what goes on the belt next": lane jars and bench jars that lift
    // now, plus the right move whatever it is (a park, when parking is the answer).
    const choice = all.filter((g) => g.bring || g.right);
    if (choice.length >= 2) {
      out.laneDecisions++;
      const cg = choice.filter((g) => g.v === 'good').length;
      const cd = choice.filter((g) => g.v === 'dead').length;
      out.laneGood += cg - 1; out.laneDead += cd; out.laneUnknown += choice.length - cg - cd;
      if (cg === 1) out.laneForcedLoose++;
      if (cg === 1 && cd === choice.length - 1) {
        out.laneForced++; laneRun++; out.longestLaneForced = Math.max(out.longestLaneForced, laneRun);
        out.forcedAt.push(step);
        const rightCols = colorSet(jarsOf(L, s, want));
        const tm = timingSensitive(L, s, want);
        const tw = !!rightCols && deadMoves.some((m) => colorSet(jarsOf(L, s, m)) === rightCols);
        const near = !!rightCols && deadMoves.some((m) => {
          const cs = colorSet(jarsOf(L, s, m));
          if (!cs || cs === rightCols) return false;
          return [...cs].some((a) => [...rightCols].some((b) => a !== b && deltaE(a, b) < NEAR_DE));
        });
        if (tm) out.timing++;
        if (tw) out.twin++;
        if (near) out.nearHue++;
        if (!tm && !tw && !near) out.critical++;
      } else laneRun = 0;
    }
    // Traps the table cannot point out at once: the after-every-move check
    // (verdict, DEAD_CAP) does not call them dead. How many sensible moves
    // (guessMove) she can play on before it does, up to depthMoves.
    for (const g of all) {
      if (g.v !== 'dead' || !g.bring) continue;
      out.traps++;
      if (verdict(L, g.ns, { solution: '' }) === 'dead') continue;
      out.silent++;
      let t = g.ns, d = 0;
      for (; d < depthMoves; d++) {
        const gm = guessMove(L, t);
        if (!gm) break;
        t = apply(L, t, gm.move).state;
        if (verdict(L, t, { solution: '' }) === 'dead') { d++; break; }
      }
      out.silentDepth += d;
      if (d >= depthMoves) out.silentDeep++;
    }
    s = apply(L, s, want).state;
  });
  out.forcedFrac = out.decisions ? out.forced / out.decisions : 0;
  out.laneForcedFrac = out.laneDecisions ? out.laneForced / out.laneDecisions : 0;
  out.trapRate = out.laneDecisions ? out.laneDead / (out.laneDead + out.laneGood + out.laneUnknown || 1) : 0;
  return out;
}

// Close palette pairs present in a picture (ΔE under NEAR_DE), e.g. "yq:2.7".
export function nearPairs(L) {
  const cs = L.colors.slice().sort(), out = [];
  for (let a = 0; a < cs.length; a++) for (let b = a + 1; b < cs.length; b++) {
    const d = deltaE(cs[a], cs[b]);
    if (d < NEAR_DE) out.push(`${cs[a]}${cs[b]}:${d.toFixed(1)}`);
  }
  return out;
}

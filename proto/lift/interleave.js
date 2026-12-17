// The Lifting Table: hang themed paintings in mixed rooms (pure, deterministic).
//
// Batches of painted pictures are PLANNED in themed chapters (book-batch2.js:
// two chapters a theme, calmer pictures first). A painting's place in its
// planned chapter fixes everything about it: its picture size (slotSize), its
// mechanics and its target clear rate (chapters.js). Matthew asked for the
// themes to be mixed on the wall (2026-12: "shuffle painting order"), so the
// planned chapters are then HUNG in mixed rooms by interleaveRooms:
//
//   - every painting keeps its planned definition (size, knobs, lanes, so its
//     signature and any save of it stay valid); only its room and place change;
//   - room k keeps planned chapter k's length and difficulty band (the gentler
//     first-of-a-theme range or the firmer second one), so the wall's rhythm and
//     the rooms' sizes stay as planned;
//   - each room takes paintings of its band and sorts them by their planned
//     place (rank = i / (n - 1)), so it still opens gently and climbs to its
//     biggest, most planned painting; a painting lands within `tol` of its rank;
//   - no two paintings of one theme (nor two that clash, e.g. look alike) share a room, so neighbours on the wall are
//     always different themes (also across a room's last and the next room's
//     first painting), and a theme is kept out of the room before it when it can.
//
// lookAlike(a, b) is the batch 2 look-alike rule (same size, more than 60% of
// the cells off the two flat grounds alike), for `clash`.
//
// It is a seeded local search: pair paintings and room places by rank, then
// swap paintings of nearly the same rank between rooms of the same band while
// that lowers the conflicts. The same input and seed always give the same wall.
//
// Batch 2's wall was hung by plan-rooms.mjs into rooms-batch2.js (data, so
// shipped rooms never move). Slotting in a later batch (e.g. batch 3): plan its
// themed chapters as chapters.js does for batch 2 (each def keeps its own knobs
// and size), then, in a plan tool like plan-rooms.mjs, once:
//   const rooms = interleaveRooms(plannedChapters, { seed, names, clash });
// with plannedChapters = [{ id, theme, band, defs: [def, ...] }] in planned
// order (defs in climbing order inside each), band = any key whose chapters
// share a difficulty range. Append the result after the rooms already hung (a
// shipped painting never moves room again without a reason: see the save notes
// in chapters.js). `names(k, defs)` names room k (k from 0 in this batch);
// roomLine(defs) writes its intro line.

import { mulberry } from './rules.js';

const rankOf = (i, n) => (n > 1 ? i / (n - 1) : 0);

/**
 * interleaveRooms(chapters, { seed, tol, names }) -> [{ id, name, line, defs, from: [plannedChapterId, ...] }]
 * chapters: [{ id, theme, band, defs }] (see above). Room ids and names come
 * from names(k, defs) -> { id, name } (default: `room${k + 1}`, "Room k+1").
 */
export function interleaveRooms(chapters, { seed = 1, tol = 0.15, names = null, passes = 60, clash = null } = {}) {
  const rng = mulberry(seed);
  // clash(defA, defB) -> true keeps two paintings out of one room (e.g. look-alikes).
  let memo = null; // item index pairs: 0 unknown, 1 apart, 2 clash
  const clashes = (x, y) => {
    if (!clash) return false;
    const k = x.n * items.length + y.n;
    if (!memo[k]) memo[k] = memo[y.n * items.length + x.n] = clash(x.d, y.d) ? 2 : 1;
    return memo[k] === 2;
  };
  // Places: one per planned painting, in planned room order.
  const places = [];
  chapters.forEach((ch, r) => ch.defs.forEach((_, i) => places.push({ r, band: ch.band, rank: rankOf(i, ch.defs.length) })));
  // Paintings, by band, paired with places by rank (ties broken by the seed).
  const items = chapters.flatMap((ch) => ch.defs.map((d, i) => ({ d, theme: ch.theme, band: ch.band, rank: rankOf(i, ch.defs.length), from: ch.id })));
  items.forEach((x, n) => { x.n = n; });
  memo = new Uint8Array(items.length * items.length);
  const at = new Array(places.length);
  for (const band of [...new Set(chapters.map((c) => c.band))]) {
    const ps = places.map((p, k) => k).filter((k) => places[k].band === band);
    const its = items.filter((x) => x.band === band);
    const key = new Map([...ps.map((k) => [`p${k}`, rng()]), ...its.map((x) => [x, rng()])]);
    ps.sort((a, b) => places[a].rank - places[b].rank || key.get(`p${a}`) - key.get(`p${b}`));
    its.sort((a, b) => a.rank - b.rank || key.get(a) - key.get(b));
    ps.forEach((k, n) => { at[k] = its[n]; });
  }
  const rooms = chapters.map((_, r) => places.map((p, k) => k).filter((k) => places[k].r === r));
  // Conflicts of room r: a theme twice in the room (10 each), a theme shared
  // with the room before or after it (1 each), and rank drift (2 per 0.1).
  const themes = (r) => (r >= 0 && r < rooms.length ? rooms[r].map((k) => at[k].theme) : []);
  const roomCost = (r) => {
    const t = themes(r);
    let c = 0;
    const xs = rooms[r].map((k) => at[k]);
    for (let a = 0; a < t.length; a++) for (let b = a + 1; b < t.length; b++) c += (t[a] === t[b] ? 10 : 0) + (clashes(xs[a], xs[b]) ? 10 : 0);
    const prev = new Set(themes(r - 1));
    for (const x of t) if (prev.has(x)) c += 1;
    // The wall's neighbours across the door: room r-1's last and room r's first painting.
    if (r > 0) {
      const ends = (q) => rooms[q].map((k) => at[k]).sort((a, b) => a.rank - b.rank || (a.d.id < b.d.id ? -1 : 1));
      const p = ends(r - 1), h = ends(r);
      if (p[p.length - 1].theme === h[0].theme) c += 10;
    }
    const got = rooms[r].map((k) => at[k].rank).sort((a, b) => a - b);
    rooms[r].forEach((k, i) => { c += 20 * Math.abs(got[i] - places[k].rank); });
    return c;
  };
  const near = (r) => [r - 1, r, r + 1].filter((x) => x >= 0 && x < rooms.length);
  const costAround = (rs) => [...new Set(rs.flatMap((r) => [...near(r)]))].reduce((s, r) => s + roomCost(r), 0);
  const order = places.map((_, k) => k);
  // Swap partners: places of the same band in other rooms whose planned ranks
  // are close enough that both paintings could stay within tol of their place.
  const partners = places.map((pa, a) => order.filter((b) => b !== a && places[b].r !== pa.r && places[b].band === pa.band && Math.abs(places[b].rank - pa.rank) <= 2 * tol));
  for (let pass = 0; pass < passes; pass++) {
    let improved = false;
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (const a of order) {
      for (const b of partners[a]) {
        const pa = places[a], pb = places[b];
        if (Math.abs(at[a].rank - pb.rank) > tol || Math.abs(at[b].rank - pa.rank) > tol) continue;
        const before = costAround([pa.r, pb.r]);
        [at[a], at[b]] = [at[b], at[a]];
        if (costAround([pa.r, pb.r]) < before - 1e-9) improved = true;
        else [at[a], at[b]] = [at[b], at[a]];
      }
    }
    if (!improved) break;
  }
  return rooms.map((ks, r) => {
    const hung = ks.map((k) => at[k]).sort((a, b) => a.rank - b.rank || (a.d.id < b.d.id ? -1 : 1));
    const defs = hung.map((x) => x.d);
    const nm = names ? names(r, defs) : { id: `room${r + 1}`, name: `Room ${r + 1}` };
    return { id: nm.id, name: nm.name, line: roomLine(defs), defs, from: hung.map((x) => x.from), themes: hung.map((x) => x.theme) };
  });
}

// "Violin, button, cucumber and six more, side by side." from a room's first three paintings.
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export function roomLine(defs) {
  const ns = defs.slice(0, 3).map((d, i) => (i ? d.name.charAt(0).toLowerCase() + d.name.slice(1) : d.name));
  const more = defs.length - ns.length;
  if (!more) return `${ns.length > 1 ? `${ns.slice(0, -1).join(', ')} and ${ns[ns.length - 1]}` : ns[0]}, side by side.`;
  return `${ns.join(', ')} and ${WORDS[more] || more} more, side by side.`;
}

// Two pictures of one size that keep more than `limit` of their subjects' cells
// alike (cells on both flat grounds, each picture's most common color, left out).
export function lookAlike(A, B, limit = 0.6) {
  const a = A.art, b = B.art;
  if (a.length !== b.length || a[0].length !== b[0].length) return false;
  const bg = (rows) => { const n = {}; for (const r of rows) for (const x of r) n[x] = (n[x] || 0) + 1; return Object.entries(n).sort((p, q) => q[1] - p[1])[0][0]; };
  const ba = bg(a), bb = bg(b);
  let same = 0, union = 0;
  for (let r = 0; r < a.length; r++) for (let k = 0; k < a[r].length; k++) {
    const x = a[r][k], y = b[r][k];
    if (x === ba && y === bb) continue;
    union++; if (x === y) same++;
  }
  return union > 0 && same / union >= limit;
}

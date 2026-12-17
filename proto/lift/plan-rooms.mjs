// Authoring tool (not loaded by the page): hangs the batch 2 paintings, planned
// in themed chapters (chapters.js BATCH2_PLAN), in mixed rooms with
// interleave.js and writes rooms-batch2.js. Run from the repo root:
//   node proto/lift/plan-rooms.mjs
// Run it ONCE per batch. The written order is what saves see (which room a
// painting hangs in, which opens first), so never re-run it over shipped rooms
// just because interleave.js changed. Deterministic: same plan and seed, same
// wall. For a later batch, plan its chapters the same way and append its rooms.
import { writeFileSync } from 'node:fs';
import { BATCH2_PLAN } from './chapters.js';
import { interleaveRooms, lookAlike } from './interleave.js';

export const BATCH2_SEED = 11;
// Soft house names (not themes), one a room, rooms 11 to 50.
const ROOM_NAMES = [
  'The long gallery', 'The morning room', 'The east landing', 'The blue parlour', 'The sunny stair',
  'The window seat', 'The quiet corner', 'The west passage', 'The little study', 'The print room',
  'The hall of frames', 'The reading nook', 'The top landing', 'The green door', 'The music room',
  'The north wing', 'The back stair', 'The bay window', 'The yellow room', 'The old library',
  'The tower stair', 'The south wing', 'The pale parlour', 'The lamp room', 'The narrow hall',
  'The corner room', 'The attic gallery', 'The red stair', 'The writing room', 'The garret',
  'The sitting room', 'The cloister walk', 'The upper hall', 'The map room', 'The box room',
  'The white room', 'The lantern hall', 'The south landing', 'The great hall', 'The last gallery',
];

const t0 = Date.now();
const rooms = interleaveRooms(BATCH2_PLAN, {
  seed: BATCH2_SEED,
  clash: (a, b) => lookAlike(a, b, 0.55), // keep look-alike pictures in different rooms
  names: (k) => ({ id: `room${k + 11}`, name: ROOM_NAMES[k] }),
});
const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const body = rooms.map((r) => `  { id: ${q(r.id)}, name: ${q(r.name)}, line: ${q(r.line)},\n    ids: [${r.defs.map((d) => q(d.id)).join(', ')}] },`).join('\n');
writeFileSync(new URL('./rooms-batch2.js', import.meta.url), `// Written by plan-rooms.mjs (interleave.js, seed ${BATCH2_SEED}): the batch 2
// paintings as they hang on the wall, chapters 11 to 50, themes mixed. Saves
// depend on this order (rooms open in turn), so it is data: edit names and
// lines by hand if you like, but never reorder shipped paintings.
export const ROOMS2 = [
${body}
];
`);
console.log(`hung ${rooms.reduce((n, r) => n + r.defs.length, 0)} paintings in ${rooms.length} rooms in ${Date.now() - t0} ms`);

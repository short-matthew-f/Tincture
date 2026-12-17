# Tincture

Tincture is a cozy color-mixing idle game for phones. You inherit a dusty dye
workshop at the edge of Harbor Town with three pigments and two mixers, and grow
it into a color factory: sources feed grinders, grinders feed mixers, vats store
the jars and the shop and the fleet sell them, while you are away too. Every
color you make or find goes into a catalog of 100 Era 1 hues, and you name the
ones you discover.

A few minutes of hands-on play always move things forward: match customers'
orders drop by drop, slide Hue boards into smooth gradients (which reveal new
tints), sort muddy batches back to pure color, pack crates for markets, merge
containers on the Merge Shelf, paint canvases for the Gallery and send Hue
Hunters to bring back pigments and postcards. Nothing decays and nothing nags:
no energy, no streaks, no countdowns, no gacha.

**Play it:** https://short-matthew-f.github.io/Tincture/

It is an installable PWA (Add to home screen) and runs offline after the first
visit. It is served by GitHub Pages straight from the repo root (no build
step); Pages must be enabled in the repository settings (Settings > Pages,
"Deploy from a branch", the deployed branch, folder `/ (root)`).

## Run it locally

Static files only, vanilla ES modules, no dependencies:

```sh
python3 -m http.server 8000      # from the repo root (or: npm run serve)
# open http://localhost:8000/
```

## Tests

```sh
npm test       # node --test "test/**/*.test.js": unit tests + the balance suite (about 17 s)
npm run test:proto  # the craft prototypes under proto/ (proto/test/*.test.js, about 3 s)
npm run e2e    # Playwright: shell smoke, the first-ten-minutes walk, the update flow, the drag harness, commissions, workshop stations, every puzzle room, Responsibility mode
```

The e2e scripts are not dependencies of the game. They import `playwright`
from the local install, `/opt/node-tools/node_modules` or the global npm root,
and launch Chromium (falling back to `/opt/pw-browsers/chromium`). When
Playwright cannot be found they print `SKIP` and exit 0. Screenshots of the
walk go to `$E2E_SHOTS` (default: `<tmpdir>/tincture-e2e-shots`).

## Shipping a new version

```sh
node tools/bump-version.js 0.5.0
```

Run it whenever shipped files change. It rewrites `src/version.js`,
`version.json` and `sw.js` together: `CACHE_VERSION` and the `SHELL` precache
list, which it regenerates by globbing every file the app loads. The service
worker installs the new version in the background and waits; players get it
from Settings > "Check for updates" > Restart (the game never reloads by
itself mid-session). A file missing from `SHELL` would break offline play, so
never hand-edit those blocks.

## Balance

```sh
node tools/balance/run.js --seeds 30            # every profile, 21 days, markdown tables
node tools/balance/run.js --profile casual --seeds 10
```

Scripted players (Forgetful, Casual, Engaged, each with and without puzzles)
drive the real sim. `test/balance.test.js` runs 5 seeds per profile and asserts
the spec's "Automated balance tests"; the tuning log is
`tools/balance/TUNING.md`.

## Files

```
index.html             the app shell: one page, every screen is a <section data-screen>
style.css              design tokens and the papercut UI kit
manifest.webmanifest   PWA manifest (name, icons, standalone display)
sw.js                  service worker: versioned precache, network-first code, waits for Restart
version.json           {"version","build"}, read by "Check for updates"
src/app.js             boot: load the save, start the Game, mount screens, register the worker
src/game.js            Game: owns state, the 250 ms tick, autosave, import/export/reset, events
src/state.js           createInitialState, SAVE_VERSION, migrate, mergeDefaults (pure)
src/pwa.js             registerSW, checkForUpdates, applyUpdate, install prompt
src/version.js         APP_VERSION (written by tools/bump-version.js)
src/sim/               game rules as pure functions on state (economy, factory, orders, hunters, ...)
src/puzzles/           grading, matching, purify and packing generators and rules (pure)
src/content/           static game data: catalog, pigments, sources, stations, rooms, hunters, events, ...
src/ui/                screens, router, overlay (toasts, modals), audio, haptics, fx
src/color.js           OKLab/OKLCH, ΔE, paint mixing, note mapping (pure)
src/rng.js             seeded PRNG and helpers (pure)
src/format.js          number and time formatting (pure)
icons/                 icon.svg source and the PNG icons
test/                  node --test suites (*.test.js) and Playwright walks (*.e2e.mjs)
tools/                 bump-version, balance simulation, icon and catalog generators
docs/DESIGN.md         the game spec (wins over prototypes)
docs/INTEGRATION-NOTES.md  integration log and open items
docs/UI-CONTRACT.md    the screen module contract
docs/prototypes/       approved look-and-feel prototypes
ARCHITECTURE.md        the module contract: state shape, sim, UI, PWA, testing
CLAUDE.md              working notes for coding agents
```

## Fiber prototypes

`proto/` holds a standalone prototype for a future fiber wing, outside the game
and its offline cache: https://short-matthew-f.github.io/Tincture/proto/

- `proto/loom/`: the Loom. Threading, tie-up, treadling or lift plan, the
  drawdown, cloth rendering and a weave mode.

## Status

- **0.7.0** (playtest: "some images seem to have only one solution path" and
  "shuffle painting order"): the Lifting Table's chapters 11 to 50 hang the
  themes mixed. Each room keeps its length and its gentle-to-planning climb,
  but takes its paintings from different themes (no two neighbours share
  one), under soft house names ("The long gallery", "The morning room", …);
  the order is data (`proto/lift/rooms-batch2.js`, written once by
  `plan-rooms.mjs` with `interleave.js`, reusable for later batches). The
  generator no longer keeps the most trap-heavy layout blindly: a batch 2
  painting must pass a readability gate (`proto/lift/narrow.mjs`: at most a
  quarter of its "which jar next" choices with a single move that keeps it
  clearable, at most 20 traps the table can't point out at once). The 25
  paintings that failed it are re-dealt (forced choices 31% → 13%, unseen
  traps 12 → 4 and trap steps 30 → 17 on average, casual clear rates still
  near their targets). Saves keep every
  mark by id and the first 104 paintings are untouched; a game in progress on
  one of the 25 re-dealt paintings starts that painting afresh.
- **0.6.0** (390 new paintings): the Lifting Table grows to 494 paintings in
  50 chapters. Forty new rooms, two per theme (the orchard, the vegetable
  patch, flowers, little creatures, farm animals, the farmyard, the woods,
  birds, the pond, the seaside, under the sea, baking, the pantry, the sewing
  room, the dye house, the village, sky and weather, travel, toys,
  celebrations), each opening gently and climbing to 27x36 pictures, with
  the mechanics of chapters 4 to 10 in turn. Pictures painted by a local
  image model in four review rounds (`proto/lift/art-batch2.json`); the
  gallery wall folds rooms past the next one into a single line.
- **0.5.2** (playtest: "I can't make the colors the quests ask for"): weekly
  "Discover new blues" steps count only colors she can really find now, and
  shrink or swap when fewer are left; orders and grading boards lean toward
  the colors her quest, commission or event needs; commissions count jars on
  hand only when they cover the step.
- **0.5.1** (the playtester asked for it): **Responsibility mode**, on by
  default in Settings. Each puzzle room (grading boards, Purify, the Tile
  Room, the Winding Room, the Lifting Table, the Dye Garden, the Tangle
  Basket, the Hoop) can be started 5 times within an hour (3, 5, 8 or 10;
  30 minutes, 1 hour or 2 hours), then it rests until the oldest play ages
  out. Only new levels, boards, batches, walls, paintings, baskets, hoops and
  garden visits count; continuing, Undo and Start over never do, and a game
  in progress is always hers to finish. A gentle sheet says when it is ready
  again ("Time for a rest from the Hoop … ready again at 3:42 PM"), hub cards
  show "2 plays left this hour" and a leaf "Rests until 3:42 PM". The
  workshop, orders, shelf, map, gallery and commissions are never limited.
  The one sanctioned exception to the no-energy rule (DESIGN.md
  "Responsibility mode").
- **0.5.0** (100+ levels each, two more rooms): the Tangle Basket (28 colors
  / 9,000; 109 baskets in 11 chapters) and the Hoop (34 colors / 14,000;
  103 hoops in 11 chapters, real hooking topology, yarn pulls taut) join
  the game. The Winding Room grows to 112 levels (11 chapters, new board
  shapes and mechanics), the Lifting Table to 104 paintings (10 chapters,
  54 from painted sources), and the Dye Garden gains the Garden Path (108
  gardens in 9 seasonal chapters). Rooms open their levels in order with a
  Continue button. npm test is faster, with a balance digest check.
- **0.4.1** (playtest: stuck in the vial and sand art games): the Lifting
  Table's Hint answers every time. Tapped while the belt was still running it
  used to only fast-forward the belt; now it waits for the belt, glows the jar
  and names it ("Try the Madder Red jar next."). When the solver runs out of
  budget it gives a sensible best guess, and a proven dead end says so. Both
  Purify and the Lifting Table get "Back to solvable": after every move the
  solver checks the position, and on a proven dead end one button quickly
  takes back just the moves it needs. The Lifting Table's spare bench spot is
  never spent; on Relaxed, the spare tube is offered when it would help.
  Purify's Murky chip now clears the cloudy layers in place, keeping every
  pour. That batch then pays the usual amount; the remembered setting for new
  batches is its own line under "This batch". The prototype gets the same
  Lifting Table fixes.
- **0.4.0** (the playtester's three favorites join the game): the Winding
  Room (Skein Stacks, 12 colors / 1,500 coins), the Lifting Table (27
  paintings, 18 colors / 3,500) and the Dye Garden (Wander and Harvest
  before dusk, 22 colors / 6,000, also on the Map; the jar row is gone).
  Each pays modestly in coins (the table and garden also in stock), has a
  daily quest type, event points and a keep-it Heritage node.
- **0.3.3** (Purify): every board is checked by a solver and rated, so each
  tier feels the same from board to board and none is ever a dead end
  (Relaxed 9–13 pours, Steady 16–21, Tricky 24–29, Master 28–34). Tricky and
  Master keep the batch color and two neighbors and pick the rest far apart.
  New Murky mode, with any tier: lower layers start cloudy and clear as they
  reach the top, for 25% more reward.
- **0.3.2** (playtest): Purify boards are made from the batch's own corner of
  the wheel (a coral batch sorts into corals, roses and peaches), mixed-in
  colors are never near-white, empty tubes read as dark glass, and the
  batch's own color glows once corked.
- **0.3.1** (whole-game "does it work?" audit, docs/AUDIT-0.3.1.md): each
  mixer and its jar are one station ("Mixer 1 makes Rose · 312 of 400 jars"),
  with "Bigger jars" for a longer time away; tap any station, the Make / Store
  / Ship meter, Seals, reputation stars or Close up shop for a short "what this
  is for" note with the right button. Commissions and Renovate name their real
  goal (the Loading Yard at 50 colors). Weekly quests swap a step she cannot do
  yet for one she can. Quests and Orders no longer redraw under her finger.
  Event banners hang over the workshop, the Steward says what it bought, and
  "vats" are called jars everywhere.
- **0.3.0** (fourth playtest): tap any quest, weekly step or the event for a
  how-to with "Take me there"; Bloom Week's bouquet orders and Neon Night's
  Era 2 preview work, and every event twist does what it says. Commissions
  count every color in a family, list her colors that count, give one next
  action and only open when she can finish them. Painting is free (no jar
  costs). The Tile Room joins the game (20 colors, 5,000 coins) with a daily
  quest and event points.
- **0.2.2** (third playtest): bonus vials (Perfect orders, events, hunter
  hauls) land in the shelf's chip colors, and vials arrive every 3 minutes
  (each worth a third, so shelf income is unchanged). Seals finally buy
  something: a Seal shop under Quests (boosts, a crate of vials, calling the
  hunters home). The Map has "Send all back out", and sending from a hunter's
  page returns to the Map. Overlays no longer fade over the screen beneath
  (the Orders "flicker"), and the board shows a row of every waiting order.
  Fleet rows say where a cart is going and that the Dispatcher reloads it.
  Gallery visitors only love a hue family she owns a color in.
- **0.2.1** (second playtest): container orders ("a Jar of …") only ask for
  the shelf's own chip colors, at most one waits on the board at a time (older
  boards are trimmed to one), the card offers "Add <color> to the shelf" or the
  merge to make, and a container order can be passed on to another shop. The
  ledger's commission line says what a step really needs ("7 more different
  colors for Festival Banners") and the workshop's Next button skips a
  commission step she has nothing in stock for.
- **0.2.0** (from the first playtest, docs/PLAN-v0.2.md):
  - **Pacing and gating:** two mixers at the start and a third bought for 60
    Coins right after the tutorial; every system is bought with Coins, colors
    only reveal the price, which shows from the start (Merge Shelf 8 colors /
    400, Hue Hunters 15 / 2,500, Gallery Wing 25 / 8,000, Commissions Phase 3
    / 20,000, Loading Yard 50 / 40,000); each purchase plays a short ceremony
    that hands off to that subgame's guide. Slower discovery, a shop reserve
    ("keep 20 jars"), and a workshop home with one Next button and segments.
  - **Merge Shelf as a match game:** 6 × 6 on one screen, five color chips,
    lines of six of a hue family merge and sell at once (1.5×, a double line
    ×2 more), drag with board-local hit testing, ghost above the finger and a
    magnet.
  - **Purifying:** one muddy batch every 2 to 3 minutes of production (backlog
    10, offline at most 3), a corked (strict) solve, four free tiers, "Sell all
    as is".
  - **Onboarding per subgame:** a `guide()` coach on every subgame's first
    open (at most 2 steps before her first action, a "How this works" replay
    link), and a "what's next" card after a first success.
  - **Gallery:** scrap an unsigned canvas, sell a signed piece to a collector.
  - **Feel:** shared springs, lift/settle, touch lift, coin arcs, stamps and
    pours (`src/ui/fx.js`) across every screen.
  - Saves from 0.1.x migrate (save v3): anything already in use stays open, the
    shelf moves to 6 × 6, and a one-time paper note says what changed.
- **Era 1 is playable:** the factory, all four puzzles, the Mixing bench, the
  Merge Shelf, the Gallery, hunters and postcards, dailies, the weekly quest
  and event rotation, commissions, Renovate and the Heritage tree, the
  first-ten-minutes tour and the Morning Ledger.
- **Eras 2 and 3 are data only:** their tables exist in `src/content`, but
  they are not playable yet (the era capstone says "coming in a later update").
- Open items and known deviations from the spec:
  [docs/DESIGN.md](docs/DESIGN.md) ("Implementation deviations") and
  [docs/INTEGRATION-NOTES.md](docs/INTEGRATION-NOTES.md) ("Open").

# Painted-asset integration — status

Branch: `claude/explore-art-assets` (from main). Draft PR, no merge or deploy without approval.
Scope: integrate the 119 painted assets in `challenge/explore/assets/{game,shared}/game/` into 13 existing explore games. Desktop only. Mechanics, pedagogy, text and scoring are unchanged.

## Games
| Game | Status | Desktop test (`t.sh <id> desk`) |
|---|---|---|
| cool-food | done | PASS (after figure update) |
| cool-drink | done | PASS |
| cool-comfort | done | PASS (after figure update) |
| leak-water | done | PASS |
| leak-light | done | PASS (after figure update) |
| leak-door | done | PASS (after figure update) |
| navigation-equipment | done | PASS |
| message-calls | in progress | — |
| message-broadcast | not started | — |
| message-field | not started | — |
| inspect-bridge | not started | — |
| inspect-pipe | not started | — |
| inspect-pole | not started (use updated father/maya figures) | — |

## How it works
- `art/kit.js`: `asset(game,name)`, `img()`, `put(key,x,feetY,h)`, `box(key,x,y,w)`, and the `R` table (width/height for each asset). Update `R` whenever an image file changes size.
- Dynamic parts (water levels, glows, shadows, beams, glass) stay as live SVG/CSS layered over the images.

## Checks
- 2026-12-16: merged main b0349cb (8 updated figures) and updated `R` for them.
- 2026-12-16: desktop runs PASS, no console errors: cool-food, cool-comfort, leak-light, leak-door, navigation-equipment.

## Known gaps
- shared/tree-02 has white patches (not used).
- shadow-yard-background has a baked shadow (cropped out in cool-comfort).
- Bottles are opaque paintings; transparency is simulated with multiply plus a live water layer.
- leak-water compare-a/b.webp are no longer referenced.
- navigation-equipment/sports-bench has a checker pattern baked in between the legs; clipped in code (`BENCH_CLIP`).

## Resume point
1. message-calls: wire painted road zones (forest, descent, hills, open hills, village, tunnel, open area), moon and Apollo 8; make the village distinct using existing art only. Then `t.sh message-calls desk`.
2. Then message-broadcast → message-field → inspect-bridge → inspect-pipe → inspect-pole.
3. Final: desktop run of all 13, `node tests/explore-budget.mjs`, CI, acceptance report.

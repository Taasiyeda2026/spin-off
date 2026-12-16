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
| message-calls | done | PASS |
| message-broadcast | done | PASS |
| message-field | in progress | — |
| inspect-bridge | not started | — |
| inspect-pipe | not started | — |
| inspect-pole | not started (use updated father/maya figures) | — |

## How it works
- `art/kit.js`: `asset(game,name)`, `img()`, `put(key,x,feetY,h)`, `box(key,x,y,w)`, and the `R` table (width/height for each asset). Update `R` whenever an image file changes size.
- Dynamic parts (water levels, glows, shadows, beams, glass) stay as live SVG/CSS layered over the images.

## Checks
- 2026-12-16: merged main b0349cb (8 updated figures) and updated `R` for them.
- 2026-12-16: desktop runs PASS, no console errors: cool-food, cool-comfort, leak-light, leak-door, navigation-equipment.
- message-calls: PASS. Road stretches mapped onto the painted road (`ROAD[].at`), with a live highlight on the current stretch and leader lines from the labels; order and signal values unchanged.
- message-broadcast: PASS. One `stage()` layer (painted stage, performer) is shown in the hall and live inside the painted TV frame (`tv()`, screen opening measured from the frame's alpha).

## Known gaps
- shared/tree-02 has white patches (not used).
- shadow-yard-background has a baked shadow (cropped out in cool-comfort).
- Bottles are opaque paintings; transparency is simulated with multiply plus a live water layer.
- leak-water compare-a/b.webp are no longer referenced.
- navigation-equipment/sports-bench has a checker pattern baked in between the legs; clipped in code (`BENCH_CLIP`).

## Resume point
1. message-field: park map, hill trail, guide with phone, rest corner, parking, Mars terrain and rover; refit coordinates without changing the pedagogical relations. Then `t.sh message-field desk`.
2. Then inspect-bridge → inspect-pipe → inspect-pole.
3. Final: desktop run of all 13, `node tests/explore-budget.mjs`, CI, acceptance report.

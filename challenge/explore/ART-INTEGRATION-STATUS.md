# Painted-asset integration: status

First 8 games: PR #64. Remaining 5 games: branch `claude/explore-art-5`. Scope: desktop only. Images are not edited or generated here; image defects go to `ASSET-CORRECTIONS.md`.

## Acceptance, 8 games (2026-12-17, final round)

| Game | Technical | Visual | Pedagogy and UX | Approved? |
|---|---|---|---|---|
| cool-food | PASS | PASS: new body, closed lid and open lid on one canvas; tray inside; front wall in front | PASS | Yes |
| cool-drink | PASS | PASS: transparent bottles, live water level, multiply removed | PASS | Yes |
| cool-comfort | PASS | PASS: shadow-free yard shown whole, sun through sky and treetops | PASS | Yes |
| leak-water | PASS | PASS: painted cutaway as the whole scene, 4-part pipe system | PASS | Yes |
| leak-light | PASS | PASS: clean gyroscope, teacher on the floor | PASS | Yes |
| leak-door | PASS | PASS: new librarian at adult height, new wheelchair visitor | PASS | Yes |
| navigation-equipment | PASS | PASS: transparent bench, `BENCH_CLIP` removed | PASS | Yes |
| message-calls | PASS | PASS: painted coach, home interior, Earth | PASS | Yes |

No open blockers. All 12 items in `ASSET-CORRECTIONS.md` are resolved; two minor visual notes remain (not blocking).

## What changed in the final rounds (code only: size, position, layers, anchoring)
- Synced with `main` three times: 31 assets, then 9 figures and the cooler body, then the closed lid. `R` in `art/kit.js` is regenerated from the real image sizes.
- `put()` now has a foot anchor (`FOOT` in `art/kit.js`) for figures with a transparent margin under the feet (girl-02).
- **cool-food:** body, closed lid, open lid, tray and front layer re-fitted to the 1248×832 body. The closed lid shares the body's canvas and box.
- **cool-drink:** water drawn behind the transparent bottles; every opacity simulation removed.
- **cool-comfort:** `YARD` crop removed. Sun track moved into the sky and the corner treetops (the new yard has buildings on the left). Clock moved to the free corner.
- **leak-water:** the terrain model (ground line, hard-layer depth, stain position, where water surfaces) is fitted to the painted cutaway. The water rules are unchanged. The test taps follow the new ground line.
- **leak-light:** gyroscope shown whole above its tag; teacher stands on the floor, in front of the board.
- **leak-door:** librarian at adult height (172) next to the children.
- **navigation-equipment:** `BENCH_CLIP` removed.
- **message-calls:** drawn bus, room and Earth replaced with the painted ones.

## Checks run
- Desktop playthrough with AXE (`tests/explore.browser.js`), all 8 games, twice after the last asset sync, and cool-food again after the closed lid:
  - from the article to the summary;
  - every step, including the planned wrong path and its feedback;
  - space console, discoveries, replay, restart, back to the article;
  - no console errors, axe clean, no storage writes.
  - All PASS.
- Visual review of every affected scene, open and closed states, from a 4th–5th-grade student's point of view.
- `node tests/explore-budget.mjs`: budget OK.
- CI ("Exploration space checks": desk, desk-short, phone, tablet): checked for the final head before merging.

## Not in scope
The remaining 5 games, mobile and tablet tuning, and Arabic need a new approval.

## Remaining 5 games (branch `claude/explore-art-5`)

| Game | Technical | Visual | Approved? |
|---|---|---|---|
| inspect-bridge | PASS | PASS: painted bridge, banks, barrier, inspection boom; guide and girl walk the bridge | Yes |
| inspect-pipe | PASS | PASS: ground cutaway, L-pipe and straight pipe, leaf blockage, pipe interior, station module and camera arm; maintenance worker and boy | Yes |
| inspect-pole | PASS | PASS: street, painted pole with three painted insulators (the questioned one darkens or brightens by time of day), Maya and her father, satellite over the painted lake | Yes |
| message-broadcast | PASS | PASS: stage, performer, broadcast camera, living room, grandparents, TV frame with the live picture, router; painted satellite | Yes |
| message-field | PASS | PASS: park map, hill trail, rest corner and parking, guide with raised phone, Mars terrain and rover | Yes |

Code only: placement, scale, layers. Hit zones follow the painted features; game rules, text and stage order are unchanged. No new image defects found.
Checks: one desktop playthrough with AXE per game, all PASS, plus a visual review of every changed scene and state.

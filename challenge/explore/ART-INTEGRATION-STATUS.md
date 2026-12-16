# Painted-asset integration: status

Branch: `claude/explore-art-assets`. Draft PR #64. No merge or deploy without approval.
Current scope: acceptance review of 8 games, on desktop only. Images are not edited or generated here. Image defects are listed in `ASSET-CORRECTIONS.md`.
Partial work on a 9th game (message-broadcast) is saved on branch `claude/explore-art-broadcast-wip` and reverted here.

## Acceptance, 8 games (2026-12-16)

| Game | Technical | Visual | Pedagogy and UX | Approved? | Blocking image |
|---|---|---|---|---|---|
| cool-food | PASS | open lid floats | PASS | **No** | ASSET-CORRECTIONS #2 |
| cool-drink | PASS | bottles opaque (multiply workaround) | PASS | **No** | #1 (critical) |
| cool-comfort | PASS | PASS (shadow-yard crop works; #5 is an improvement) | PASS | Yes | — |
| leak-water | PASS | PASS (#6, #7 are improvements) | PASS | Yes | — |
| leak-light | PASS | gyroscope checker visible | PASS | **No** | #4 |
| leak-door | PASS | PASS | PASS | Yes | — |
| navigation-equipment | PASS | bench checker (hidden by clip workaround) | PASS | **No** | #3 |
| message-calls | PASS | PASS (drawn bus, Earth and room: #9 is an improvement) | PASS | Yes | — |

Not all 8 are approved, so PR #64 stays a draft. Nothing is merged or deployed.

## Checks run
- Desktop playthrough (`tests/explore.browser.js desk 1280 800` with AXE), each game from the article to the summary:
  - entry from the article;
  - every step, including the planned wrong path and its feedback;
  - space console, 4 discoveries, replay, restart dialog, back to the article;
  - no storage writes, axe clean, no console errors.
- All 8 games PASS. The four games changed in this round (cool-food, cool-drink, cool-comfort, leak-water) were re-run after the fixes and PASS.
- `node tests/explore-budget.mjs`: budget OK.
- Branch in sync with `main`, which has no newer images (checked 2026-12-16).
- CI ("Exploration space checks": desk, desk-short, phone, tablet, all games): the last finished runs (f528b79, 293cbf8) are green. Newer runs were queued at the time of writing.
- Student-eye review of every screenshot, every scene:
  - the instructions say what to do;
  - feedback appears after each action, and every wrong choice gets an explanation;
  - each step ends in a discovery that the summary repeats;
  - the space link is a NASA-sourced story that follows the console.

## Fixed in the acceptance round (code only: placement, scale, layer order)
- **cool-food:**
  - the "gear taken out" marker read as a red crosshair; it is now a ball, next to box A;
  - box A moves visibly toward the door (prompt: "next to the door, in the sun").
- **cool-drink:** flat drawn shapes for the unpacked items are replaced by an existing painted coat.
- **cool-comfort:**
  - the wall shadow rose up the far yard like a gray box; it now lies on the ground strip of the benches, on the side away from the sun, with soft edges;
  - the "חם מאוד" tag was hidden behind the group; it moved above the heads.
- **leak-water:** two white ovals on the wet stain looked like eyes; they are now a faint sheen.
- **Reverted:** a squashed, flipped lid copy (image distortion) and a "solid" bottle variant. Both were workarounds for image defects and are against the rules.

## Known gaps (re-checked)
- Bottles: the image is opaque. ASSET-CORRECTIONS #1 (critical).
- Cooler: no open-lid image. #2.
- Sports bench: checker painted in; clipped in code. #3.
- Gyroscope: checker painted in. #4.
- Shadow-yard background: baked shadow; cropped in code. #5.
- Soil cutaway and pipe: composed in code. #6, #7.
- tree-02: white patches; not used. #10.
- leak-water compare-a/b.webp are no longer referenced (no defect).

## Resume point
1. Wait for new images from the owner (ASSET-CORRECTIONS #1 to #4 block approval).
2. For each new image:
   - update `R` in `art/kit.js`;
   - remove the matching workaround (list at the end of ASSET-CORRECTIONS.md);
   - re-run `t.sh <game> desk`.
3. When all 8 are approved and CI is green, the owner has approved merge and deploy of these 8 games. Then check them on the live site.
4. Do not start the remaining 5 games, mobile, tablet or Arabic without new approval.

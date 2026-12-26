# SPIN-OFF — Explore reference acceptance standard

> **Superseded for games on the new screen** (those with a file in `challenge/explore/stories/`): five scenes under four progress dots, one 370px card beside a full scene, approved Hebrew and Arabic texts, no discoveries, hints without text, 1366×657 and 1920×969 only. See the first part of `challenge/explore/README.md`. The rules below hold only for games still on the earlier screen.

Reference: inspect-pipe, approved PR #72; merge commit c8c6f132ef6814f58a0671962de80bb9bcea0887.

## Pedagogy
- Grades 4–5; six stages, four discoveries; typical play 5–8 minutes, 17–25 meaningful actions, 350–450 Hebrew words (hints separate).
- Begin with a concrete everyday problem, predict, investigate, compare evidence, connect to space science, and finish with an open independent idea.
- Two levels of hints: thinking first, explicit action second. No automatic answer markers, penalty, score, timer, login, persistence or ready-made invention.
- Keep prompts short (aim <=12 words) and feedback <=15 words; preserve scientific accuracy.

## Visual and interaction design
- Target devices: desktop and laptop computers only. Phones are not a project requirement: no phone fixes, no phone acceptance runs, no phone screenshots, and no changes to existing phone CSS/code without a real need.
- Reference screens: 1366×768 and 1920×1080 at 100% browser zoom. Judge layout by the browser's real visible area (about 1366×657 and 1920×969 after browser toolbars and taskbar), not by the full screen size.
- Desktop target: approximately 75% scene / 25% controls when the mechanic permits. Preserve art aspect ratio, readable text, realistic placement and depth. Adapt to available viewport height, not a fixed screenshot size.
- Use actual existing assets where appropriate; no decorative filler. The scene must respond meaningfully to each action. Do not stretch art or misalign hotspots.
- Feedback and next button must never overlap controls or evidence. Avoid needless scrolling, but permit natural document scrolling for genuinely long content; never clip or hide required content to pass a test.
- Preserve mouse and keyboard access, focus and WCAG A/AA checks.

## Acceptance gates
- Run budget and asset checks, then the browser matrix: laptop (1366×657 visible) and desktop (1920×969 visible), plus the wrong-try paths. No feedback overlap, inaccessible controls, JS errors or horizontal overflow.
- Review desktop/laptop screenshots (1366×768 and 1920×1080) of all six stages and relevant intermediate states; automated passes do not replace scientific/pedagogical/visual review.
- Track every game independently. Do not change the approved inspect-pipe art or mission as part of rollout. Do not merge PR #71 to main before the remaining games and full CI are approved.

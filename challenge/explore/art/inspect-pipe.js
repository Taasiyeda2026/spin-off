// Illustrations & scoped theme for "צילום בתוך צינור" (Master Game — SPIN-OFF).
// Uses the nine custom semi-realistic WebP assets in challenge/explore/assets/inspect-pipe/game/.
import * as k from './kit.js';

const FONT = k.FONT;
const A = n => k.asset('inspect-pipe', n);
const R = n => k.R['inspect-pipe/' + n];

// Scoped UI/UX theme injected only when inspect-pipe is active (zero impact on other games or engine).
const THEME_ID = 'inspect-pipe-theme';
const THEME_CSS = `
.app.mission-inspect-pipe {
  --ip-surface: rgba(8, 22, 42, .86);
  --ip-surface-2: rgba(12, 31, 58, .92);
  --ip-border: rgba(94, 214, 255, .24);
  --ip-amber: #ffd166;
  --ip-mint: #5ce6a0;
  --ip-shadow: 0 22px 54px rgba(0, 0, 0, .52);
}

/* Scene frames: deep cinema bezel with subtle inner rim */
.app.mission-inspect-pipe :is(.brief-screen, .sim-view, .trade-view, .tx-console, .tx-view) {
  border-color: var(--ip-border);
  box-shadow: var(--ip-shadow), inset 0 1px 0 rgba(255, 255, 255, .07);
}
.app.mission-inspect-pipe .sim-view,
.app.mission-inspect-pipe .trade-view {
  background: #07111d;
}
.app.mission-inspect-pipe .sim-model {
  background: rgba(4, 12, 24, .78);
  border: 1px solid rgba(255, 255, 255, .14);
  backdrop-filter: blur(6px);
  font-size: .76rem;
  letter-spacing: .02em;
}

/* Smooth motion for SVG layers in inspect-pipe */
.app.mission-inspect-pipe .ip-tr {
  transition: opacity .55s cubic-bezier(.22, .8, .26, 1), transform .65s cubic-bezier(.22, .8, .26, 1);
}
.app.mission-inspect-pipe .ip-tr-fast {
  transition: opacity .32s ease, transform .38s cubic-bezier(.22, .8, .26, 1);
}
.app.mission-inspect-pipe .ip-pulse {
  animation: ipPulse 2.4s ease-in-out infinite;
  transform-box: fill-box;
  transform-origin: center;
}
@keyframes ipPulse {
  0%, 100% { opacity: .72; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.06); }
}
.app.mission-inspect-pipe .ip-cable-flow {
  animation: ipCableFlow 1.15s linear infinite;
}
@keyframes ipCableFlow {
  to { stroke-dashoffset: -36; }
}
.app.mission-inspect-pipe .ip-ripple {
  animation: ipRipple 2.8s ease-out infinite;
  transform-box: fill-box;
  transform-origin: center;
}
@keyframes ipRipple {
  0% { opacity: .55; transform: scale(.86); }
  70% { opacity: .15; transform: scale(1.12); }
  100% { opacity: 0; transform: scale(1.18); }
}

/* Interactive scene hotspots: subtle hover/focus ring; yellow hint ring ONLY on .glow-hint */
.app.mission-inspect-pipe .scene-hit {
  border-radius: 18px;
}
.app.mission-inspect-pipe .scene-hit:hover,
.app.mission-inspect-pipe .scene-hit:focus-visible {
  border-color: rgba(123, 231, 255, .65);
  background: radial-gradient(circle, rgba(123, 231, 255, .1), transparent 72%);
  box-shadow: 0 0 0 2px rgba(123, 231, 255, .2);
}
.app.mission-inspect-pipe .scene-hit.glow-hint {
  border: 2.5px dashed rgba(255, 209, 102, .95);
  background: radial-gradient(circle, rgba(255, 209, 102, .16), transparent 72%);
  box-shadow: 0 0 0 4px rgba(255, 209, 102, .25);
}

/* Stage 1: Briefing — atmospheric graphic-novel opening */
.app.mission-inspect-pipe .brief-grid {
  background-image: none;
  box-shadow: inset 0 0 90px rgba(2, 8, 18, .68), inset 0 -40px 60px rgba(2, 8, 18, .55);
}
.app.mission-inspect-pipe .brief-screen::after {
  content: "";
  position: absolute;
  inset: 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, .14);
  pointer-events: none;
}
.app.mission-inspect-pipe .brief-card {
  background: linear-gradient(160deg, rgba(11, 29, 54, .95), rgba(6, 17, 34, .96));
  border: 1px solid var(--ip-border);
  box-shadow: var(--ip-shadow);
  gap: 12px;
}
.app.mission-inspect-pipe .brief-from {
  display: inline-flex;
  align-self: flex-start;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(75, 238, 255, .1);
  border: 1px solid rgba(75, 238, 255, .28);
  font-size: .86rem;
}
.app.mission-inspect-pipe .brief-quote {
  color: #fffdf7;
  text-shadow: 0 2px 16px rgba(0, 0, 0, .4);
}
.app.mission-inspect-pipe .brief-line {
  color: #cfe3f4;
}
.app.mission-inspect-pipe .brief-mission {
  background: linear-gradient(135deg, rgba(255, 209, 102, .14), rgba(75, 238, 255, .08));
  border: 1px solid rgba(255, 209, 102, .45);
  border-inline-start: 4px solid var(--ip-amber);
  color: #fff5d9;
}

/* Stages 2 & 3: Control rail & tactile instrument controls */
.app.mission-inspect-pipe .sim-seg {
  width: 100%;
  background: linear-gradient(160deg, var(--ip-surface-2), var(--ip-surface));
  border: 1px solid var(--ip-border);
  padding: 10px 12px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, .3);
}
.app.mission-inspect-pipe .sim-opts {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.app.mission-inspect-pipe .sim-opt {
  justify-content: center;
  min-height: 46px;
  padding: 0 8px;
  border-radius: 12px;
  background: rgba(6, 19, 38, .9);
  transition: transform .15s ease, border-color .2s, background .2s, box-shadow .2s;
}
.app.mission-inspect-pipe .sim-opt[aria-pressed="true"] {
  background: linear-gradient(135deg, #ffd166, #ff9f43);
  color: #161004;
  font-weight: 800;
  box-shadow: 0 6px 18px rgba(255, 193, 79, .38);
}
.app.mission-inspect-pipe .sim-pipe-size .sim-ctrls {
  flex-direction: column;
  align-items: stretch;
}
.app.mission-inspect-pipe .sim-pipe-size .sim-btn {
  width: 100%;
  border-radius: 14px;
}
.app.mission-inspect-pipe .predict {
  width: 100%;
  margin-top: 0;
  background: linear-gradient(155deg, rgba(12, 34, 62, .94), rgba(7, 21, 40, .94));
  border: 1.5px solid rgba(75, 238, 255, .42);
  box-shadow: 0 12px 30px rgba(0, 0, 0, .35);
}
.app.mission-inspect-pipe .predict.is-chosen {
  background: rgba(8, 25, 48, .82);
  border-color: rgba(75, 238, 255, .28);
}

/* Stage 4: Investigator decision workbench */
.app.mission-inspect-pipe .trade-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  width: 100%;
}
.app.mission-inspect-pipe .trade-btn {
  width: 100%;
  min-height: 52px;
  border-radius: 14px;
  padding: 10px 14px;
  background: linear-gradient(150deg, rgba(11, 33, 62, .94), rgba(7, 21, 40, .94));
  border: 1.5px solid var(--ip-border);
  justify-content: flex-start;
  text-align: start;
  line-height: 1.3;
}
.app.mission-inspect-pipe .trade-btn[aria-pressed="true"] {
  border-color: var(--ip-amber);
  background: linear-gradient(150deg, rgba(44, 38, 18, .9), rgba(14, 29, 48, .95));
  box-shadow: 0 0 0 2px rgba(255, 209, 102, .22);
}
.app.mission-inspect-pipe .trade-btn.is-used::after {
  content: "✓";
  margin-inline-start: auto;
  color: var(--ip-mint);
  font-weight: 900;
}
.app.mission-inspect-pipe .trade-results {
  grid-template-columns: 1fr;
  gap: 8px;
}
.app.mission-inspect-pipe .trade-result {
  background: linear-gradient(145deg, rgba(16, 30, 52, .94), rgba(10, 21, 38, .94));
  border: 1px solid rgba(255, 209, 102, .35);
  border-inline-start: 4px solid var(--ip-amber);
  font-size: .95rem;
  line-height: 1.4;
}
.app.mission-inspect-pipe .trade-result svg {
  color: var(--ip-amber);
}
.app.mission-inspect-pipe .need {
  background: linear-gradient(160deg, rgba(14, 33, 58, .96), rgba(8, 20, 38, .96));
  border: 1.5px solid rgba(255, 209, 102, .52);
  margin-top: 8px;
  padding: 12px;
}
.app.mission-inspect-pipe .need-opt {
  border-radius: 12px;
  font-size: .95rem;
}

/* Stage 5: Space climax */
.app.mission-inspect-pipe .tx-console {
  background: linear-gradient(180deg, rgba(6, 17, 34, .96), rgba(3, 10, 22, .98));
  padding: 10px;
}
.app.mission-inspect-pipe .tx-bar {
  margin-bottom: 8px;
}
.app.mission-inspect-pipe .tx-true {
  background: linear-gradient(140deg, rgba(26, 48, 92, .82), rgba(15, 27, 54, .92));
  border: 1px solid rgba(155, 140, 255, .45);
}
.app.mission-inspect-pipe .tx-spark {
  background: linear-gradient(135deg, rgba(46, 38, 16, .88), rgba(9, 24, 46, .95));
  border: 1.5px solid rgba(255, 209, 102, .65);
}

/* Stage 6: Mission complete dossier */
.app.mission-inspect-pipe .rep-problem {
  background: linear-gradient(145deg, rgba(12, 36, 66, .92), rgba(7, 22, 42, .96));
  border: 1.5px solid rgba(75, 238, 255, .42);
  box-shadow: var(--ip-shadow);
}
.app.mission-inspect-pipe .rep-card {
  background: linear-gradient(145deg, rgba(10, 34, 44, .92), rgba(7, 23, 42, .94));
  border: 1px solid rgba(94, 227, 161, .42);
  box-shadow: 0 8px 22px rgba(0, 0, 0, .28);
}
.app.mission-inspect-pipe .rep-open {
  background: linear-gradient(145deg, rgba(36, 31, 14, .75), rgba(8, 22, 42, .92));
  border: 1.5px solid rgba(255, 209, 102, .52);
  max-width: none;
  width: 100%;
}

/* Desktop proportions: unified 75% scene / 25% compact rail across all stages, zero scroll at 100% zoom */
@media (min-width: 961px) {
  .app.mission-inspect-pipe .stage-briefing .brief {
    grid-template-columns: minmax(0, 3fr) minmax(260px, 1fr);
    gap: 16px;
    min-height: 0;
    align-items: center;
  }
  .app.mission-inspect-pipe .stage-briefing .brief-screen {
    max-width: min(100%, calc((100dvh - 255px) * 16 / 9));
    max-height: calc(100dvh - 255px);
    justify-self: center;
  }
  .app.mission-inspect-pipe .stage-briefing .brief-card {
    padding: 18px 20px;
    gap: 10px;
  }
  .app.mission-inspect-pipe .stage-briefing .brief-quote {
    font-size: clamp(1.15rem, 1.7vw, 1.48rem);
  }

  /* Stage 6 (investigation dossier): balanced single-screen summary */
  .app.mission-inspect-pipe .report {
    gap: 10px 16px;
    max-width: 1240px;
    margin-inline: auto;
  }
  .app.mission-inspect-pipe .rep-problem {
    padding: 14px 18px;
  }
  .app.mission-inspect-pipe .rep-q {
    padding: 8px 12px;
  }
  .app.mission-inspect-pipe .rep-card {
    padding: 9px 12px;
  }
  .app.mission-inspect-pipe .rep-open {
    padding: 12px 16px;
  }
}

/* Short desktop briefing: reserve the existing dock/header space rather than
   stretching the opening illustration past the available play area. */
@media (min-width: 961px) and (max-height: 680px) {
  .app.mission-inspect-pipe .stage-briefing .brief {
    grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr);
    gap: 12px;
  }
  .app.mission-inspect-pipe .stage-briefing .brief-screen {
    max-width: calc((100dvh - 255px) * 16 / 9);
    max-height: calc(100dvh - 255px);
    justify-self: center;
  }
  .app.mission-inspect-pipe .stage-briefing .brief-card {
    padding: 12px 14px;
    gap: 5px;
  }
  .app.mission-inspect-pipe .stage-briefing .brief-quote {
    font-size: 1.15rem;
    line-height: 1.25;
  }
  .app.mission-inspect-pipe .stage-briefing .brief-mission {
    margin-block: 2px;
    padding: 6px 10px;
  }
}

@media (max-width: 960px) {
  .app.mission-inspect-pipe .trade-row {
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  }
}

@media (max-width: 640px) {
  .app.mission-inspect-pipe .sim-seg {
    padding: 8px;
  }
  .app.mission-inspect-pipe .sim-opt {
    min-height: 44px;
    font-size: .92rem;
  }
  .app.mission-inspect-pipe .brief-card {
    padding: 16px;
  }
}


/* Short laptop screens: keep the complete investigation summary and its actions in view.
   The evidence remains readable; the three team questions sit side by side instead of stacking. */
@media (min-width: 961px) and (max-height: 700px) {
  .app.mission-inspect-pipe .report {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-rows: auto auto auto auto;
    gap: 6px 10px;
    align-items: start;
  }
  .app.mission-inspect-pipe .rep-title {
    grid-column: 1 / -1;
    font-size: 1.35rem;
    line-height: 1.2;
    margin: 0;
  }
  .app.mission-inspect-pipe .rep-problem {
    grid-column: 1;
    grid-row: 2 / span 2;
    padding: 8px 10px;
  }
  .app.mission-inspect-pipe .rep-problem > p {
    font-size: 1rem;
    line-height: 1.25;
    margin: 3px 0 5px;
  }
  .app.mission-inspect-pipe .rep-qs {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 5px;
    margin-top: 5px;
  }
  .app.mission-inspect-pipe .rep-q {
    padding: 4px 7px;
  }
  .app.mission-inspect-pipe .rep-q dt {
    font-size: .82rem;
  }
  .app.mission-inspect-pipe .rep-q dd {
    font-size: .84rem;
    line-height: 1.25;
    margin-top: 1px;
  }
  .app.mission-inspect-pipe .rep-sub {
    grid-column: 2;
    grid-row: 2;
    font-size: .95rem;
    margin: 0 0 3px;
  }
  .app.mission-inspect-pipe .rep-grid {
    grid-column: 2;
    grid-row: 3;
    gap: 4px;
  }
  .app.mission-inspect-pipe .rep-card {
    padding: 5px 8px;
    gap: 6px;
  }
  .app.mission-inspect-pipe .rep-card p {
    font-size: .86rem;
    line-height: 1.25;
  }
  .app.mission-inspect-pipe .rep-open {
    grid-column: 1 / -1;
    grid-row: 4;
    display: grid;
    grid-template-columns: minmax(0, .8fr) minmax(0, 2.2fr);
    align-items: center;
    gap: 5px 8px;
    width: 100%;
    max-width: none;
    margin: 0;
    padding: 6px 10px;
    font-size: .9rem;
  }
  .app.mission-inspect-pipe .rep-open > p {
    grid-column: 1;
    font-size: .9rem;
    line-height: 1.2;
  }
  .app.mission-inspect-pipe .rep-ask {
    grid-column: 2;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 5px;
    margin: 0;
  }
  .app.mission-inspect-pipe .rep-ask-opt {
    min-height: 44px;
    padding: 5px 7px;
    font-size: .82rem;
    line-height: 1.2;
  }
  .app.mission-inspect-pipe .rep-mine {
    grid-column: 1 / -1;
    margin: 0;
    font-size: .82rem;
  }
  .app.mission-inspect-pipe .rep-actions {
    grid-column: 1 / -1;
    grid-row: 5;
    margin: 0;
    gap: 6px;
  }
  .app.mission-inspect-pipe .rep-actions .btn {
    min-height: 44px;
    padding: 6px 12px;
  }
}
`;

export function initTheme() {
  if (typeof document === 'undefined') return;
  document.getElementById('app')?.classList.add('mission-inspect-pipe');
  if (!document.getElementById(THEME_ID)) {
    const style = document.createElement('style');
    style.id = THEME_ID;
    style.textContent = THEME_CSS;
    document.head.append(style);
  }
}

// ---------- Stage 2: Eye-level look into the pipe mouth -> Cutaway reveal ----------
export const PIPE = {
  leaves: [695, 422, 190, 114],   // compact wet leaf pile nested naturally on the foreground mouth lip
  bend: [425, 200, 155, 145],     // visible curving bend inside the concrete tunnel
  open: [120, 250, 130, 140]
};

export function cutScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  const pipeCutH = 790 / R('drain-pipe-cutaway');
  const leafLipH = 165 / R('pipe-leaf-blockage');
  const smallLeafH = 82 / R('pipe-leaf-blockage');
  return k.svg('0 0 1000 540', 'מבט מגובה העיניים אל תוך פתח צינור ניקוז חשוך עם פנייה, וחתך האדמה לאחר הגילוי', `${k.defs(id)}
<defs>
  <!-- Natural darkness mask: white = dark shadow, black = lit pipe surface revealed -->
  <radialGradient id="${id('mask-mouth-rim')}" cx=".5" cy=".96" r=".62">
    <stop offset="0" stop-color="#000" stop-opacity=".72"/>
    <stop offset=".45" stop-color="#000" stop-opacity=".22"/>
    <stop offset="1" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${id('mask-weak')}" cx=".48" cy=".76" r=".42">
    <stop offset="0" stop-color="#000" stop-opacity=".95"/>
    <stop offset=".52" stop-color="#000" stop-opacity=".62"/>
    <stop offset=".85" stop-color="#000" stop-opacity=".15"/>
    <stop offset="1" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${id('mask-strong')}" cx=".50" cy=".52" r=".56">
    <stop offset="0" stop-color="#000" stop-opacity="1"/>
    <stop offset=".58" stop-color="#000" stop-opacity=".86"/>
    <stop offset=".88" stop-color="#000" stop-opacity=".42"/>
    <stop offset="1" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${id('mask-past-bend')}" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fff" stop-opacity=".98"/>
    <stop offset=".6" stop-color="#fff" stop-opacity=".84"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <mask id="${id('dark-mask-0')}">
    <rect width="1000" height="540" fill="#fff"/>
    <rect width="1000" height="540" fill="url(#${id('mask-mouth-rim')})"/>
  </mask>
  <mask id="${id('dark-mask-1')}">
    <rect width="1000" height="540" fill="#fff"/>
    <rect width="1000" height="540" fill="url(#${id('mask-mouth-rim')})"/>
    <ellipse cx="480" cy="415" rx="340" ry="210" fill="url(#${id('mask-weak')})"/>
  </mask>
  <mask id="${id('dark-mask-2')}">
    <rect width="1000" height="540" fill="#fff"/>
    <rect width="1000" height="540" fill="url(#${id('mask-mouth-rim')})"/>
    <ellipse cx="505" cy="275" rx="495" ry="315" fill="url(#${id('mask-strong')})"/>
    <ellipse cx="536" cy="306" rx="40" ry="36" fill="url(#${id('mask-past-bend')})" opacity=".9"/>
  </mask>

  <!-- Subtle natural warm surface bounce on the concrete (no flat 2D paper cone) -->
  <radialGradient id="${id('warm-weak')}" cx=".48" cy=".78" r=".4">
    <stop offset="0" stop-color="#fff3cc" stop-opacity=".28"/>
    <stop offset=".6" stop-color="#ffd98a" stop-opacity=".1"/>
    <stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${id('warm-strong')}" cx=".5" cy=".5" r=".52">
    <stop offset="0" stop-color="#fff8de" stop-opacity=".36"/>
    <stop offset=".55" stop-color="#ffe2a3" stop-opacity=".14"/>
    <stop offset="1" stop-color="#ffe2a3" stop-opacity="0"/>
  </radialGradient>

  <!-- Eye-level concrete mouth rim framing the outer corners of the viewport -->
  <radialGradient id="${id('mouth-frame')}" cx=".5" cy=".5" r=".64">
    <stop offset=".68" stop-color="#05080d" stop-opacity="0"/>
    <stop offset=".9" stop-color="#05080d" stop-opacity=".5"/>
    <stop offset="1" stop-color="#03060a" stop-opacity=".88"/>
  </radialGradient>

  <!-- Cutaway gradients -->
  <linearGradient id="${id('cut-beam')}" x1="0" y1=".5" x2="1" y2=".5">
    <stop offset="0" stop-color="#fff7cf" stop-opacity=".92"/>
    <stop offset=".68" stop-color="#ffe49c" stop-opacity=".55"/>
    <stop offset="1" stop-color="#ffd67a" stop-opacity=".12"/>
  </linearGradient>
  <linearGradient id="${id('cut-dark')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#030508" stop-opacity="0"/>
    <stop offset=".24" stop-color="#030508" stop-opacity=".94"/>
    <stop offset="1" stop-color="#020407" stop-opacity=".98"/>
  </linearGradient>
  <filter id="${id('trench')}" x="-10%" y="-15%" width="120%" height="140%">
    <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#140a04" flood-opacity=".85"/>
  </filter>
  <filter id="${id('soft-sh')}" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="5"/>
  </filter>
</defs>

<!-- CUTAWAY VIEW (revealed when the bend limit is discovered) -->
<g class="cutaway-view ip-tr" opacity="0">
  ${k.img(A('drain-ground-cutaway'), 0, 0, 1000, 540, { fit: 'slice', align: 'xMidYMid' })}
  <!-- Subtle architectural callout linking the yard drain mouth to the underground pipe cutaway -->
  <g pointer-events="none" opacity=".78">
    <path d="M402 288 L170 294 M452 288 L885 294" stroke="#9be7ff" stroke-width="1.6" stroke-dasharray="6 5" fill="none"/>
    <circle cx="426" cy="276" r="40" fill="none" stroke="#9be7ff" stroke-width="1.6" stroke-dasharray="5 5" opacity=".7"/>
  </g>
  <path d="M148 274 H828 Q946 274 946 392 V540 H838 V396 Q838 364 806 364 H148Z" fill="#1b0e06" opacity=".68" filter="url(#${id('soft-sh')})"/>
  <g class="pipe" filter="url(#${id('trench')})">
    ${k.img(A('drain-pipe-cutaway'), 156, 276, 790, pipeCutH)}
  </g>
  <path class="beam ip-tr-fast" d="M180 325 L520 301 L520 349Z" fill="url(#${id('cut-beam')})" opacity="0"/>
  <g class="dark ip-tr">
    <path d="M685 282 H800 Q896 282 896 392 V540 H824 V396 Q824 358 786 358 H685Z" fill="url(#${id('cut-dark')})"/>
    <g transform="translate(860 456)">
      <g class="ip-pulse">
        <circle r="24" fill="#c74e2b" stroke="#ffd166" stroke-width="2.5"/>
        <text y="9" text-anchor="middle" font-size="28" font-weight="900" fill="#fff" font-family="${FONT}">?</text>
      </g>
    </g>
  </g>
  <!-- Surface leaves settled naturally beside the concrete drain mouth lip -->
  <ellipse cx="362" cy="278" rx="34" ry="8" fill="#0d0905" opacity=".46" filter="url(#${id('soft-sh')})"/>
  ${k.img(A('pipe-leaf-blockage'), 326, 280 - smallLeafH * .82, 72, smallLeafH * .82)}
  <!-- Characters grounded naturally on the flat yard curb to the left and right of the drain mouth -->
  <ellipse cx="268" cy="264" rx="22" ry="5" fill="#000" opacity=".32"/>
  ${k.put('shared/boy-02', 268, 264, 114)}
  <ellipse cx="628" cy="264" rx="30" ry="6" fill="#000" opacity=".32"/>
  ${k.put('shared/maintenance-worker', 628, 264, 154)}
  <!-- Flashlight positioned directly in front of the cutaway pipe mouth aiming straight in -->
  <g class="lamp ip-tr-fast" opacity="0" transform="translate(182 325) scale(-1 1)">
    ${k.img(A('inspection-flashlight'), 0, -32, 128, 64)}
    <ellipse cx="6" cy="0" rx="8" ry="18" fill="#fff8d6" opacity=".9" filter="url(#${id('soft-sh')})"/>
  </g>
</g>

<!-- FIRST-PERSON EYE-LEVEL MOUTH VIEW -->
<g class="mouth-view ip-tr">
  <!-- Full-bleed concrete tunnel looking straight in at eye level -->
  ${k.img(A('pipe-mouth-bend-view'), 0, 0, 1000, 540, { fit: 'slice', align: 'xMidYMid' })}

  <!-- Physically natural darkness layer with dedicated radial illumination masks (0/1/2) -->
  <rect class="mouth-shade ip-tr-fast" data-uid="${uid}" x="0" y="0" width="1000" height="540" fill="#02050a" opacity=".95" mask="url(#${id('dark-mask-0')})"/>

  <!-- Subtle natural warm concrete surface glow from viewer-held flashlight -->
  <rect class="warm-weak-g ip-tr-fast" width="1000" height="540" fill="url(#${id('warm-weak')})" opacity="0" style="mix-blend-mode:screen" pointer-events="none"/>
  <rect class="warm-strong-g ip-tr-fast" width="1000" height="540" fill="url(#${id('warm-strong')})" opacity="0" style="mix-blend-mode:screen" pointer-events="none"/>

  <!-- Outer concrete entrance rim vignette (eye-level peering sensation) -->
  <rect width="1000" height="540" fill="url(#${id('mouth-frame')})" pointer-events="none"/>

  <!-- Compact wet leaves nested naturally on the foreground concrete mouth lip -->
  <g class="entry-leaves">
    <ellipse cx="792" cy="526" rx="88" ry="18" fill="#020408" opacity=".78" filter="url(#${id('soft-sh')})"/>
    ${k.img(A('pipe-leaf-blockage'), 710, 434, 165, leafLipH)}
  </g>

  <!-- Viewer-held flashlight entering from outside bottom-left corner (NOT resting inside the pipe) -->
  <g class="flashlight" transform="translate(112 508) rotate(-32) scale(-1 1)" pointer-events="none">
    ${k.img(A('inspection-flashlight'), -12, -52, 200, 100)}
    <ellipse class="lens-glow ip-tr-fast" cx="-2" cy="0" rx="10" ry="28" fill="#fff7d4" opacity="0" filter="url(#${id('soft-sh')})"/>
  </g>
</g>`, 'cut');
}

export function cutUpdate(svg, s) {
  const cutaway = svg.querySelector('.cutaway-view');
  const mouth = svg.querySelector('.mouth-view');
  cutaway.style.opacity = s.bend ? 1 : 0;
  mouth.style.opacity = s.bend ? 0 : 1;

  // Update stage heading when transitioning from mouth view to cutaway view
  const titleEl = svg.closest('.sim-act')?.querySelector('.step-title');
  if (titleEl) titleEl.textContent = s.bend ? 'מבט בחתך: איפה האור נעצר?' : 'מה רואים מהפתח?';

  // Natural masked illumination from the viewer's direction (swapping static mask avoids SVG repaint bugs)
  const shade = svg.querySelector('.mouth-shade');
  const uid = shade.dataset.uid;
  shade.setAttribute('mask', `url(#${uid}-dark-mask-${s.light})`);
  shade.style.opacity = [.95, .92, .88][s.light];
  svg.querySelector('.warm-weak-g').style.opacity = s.light === 1 ? 1 : 0;
  svg.querySelector('.warm-strong-g').style.opacity = s.light === 2 ? 1 : 0;
  svg.querySelector('.lens-glow').style.opacity = [0, .5, .95][s.light];

  // Cutaway view beam
  const b = svg.querySelector('.beam');
  b.style.opacity = [0, .42, .88][s.light];
  b.setAttribute('d', s.light === 2 ? 'M180 325 L716 288 L716 362Z' : 'M180 325 L520 301 L520 349Z');
  svg.querySelector('.lamp').style.opacity = s.light ? 1 : 0;
}

// ---------- Stage 3: Inspection camera moving inside the pipe ----------
export function camScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  const leafRatio = R('pipe-leaf-blockage');
  return k.svg('0 0 1000 520', 'מצלמת צינור נעה קדימה לאורך טבעות החיבור אל ערמת העלים', `${k.defs(id)}
<defs>
  <clipPath id="${id('cam-clip')}"><rect x="0" y="0" width="1000" height="520"/></clipPath>
  <radialGradient id="${id('cam-lamp')}" cx=".5" cy=".54" r=".52">
    <stop offset="0" stop-color="#fff9e2" stop-opacity=".36"/>
    <stop offset=".48" stop-color="#ffe7b0" stop-opacity=".12"/>
    <stop offset="1" stop-color="#04080f" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${id('cam-vig')}" cx=".5" cy=".5" r=".66">
    <stop offset=".55" stop-color="#03070e" stop-opacity="0"/>
    <stop offset=".85" stop-color="#03070e" stop-opacity=".42"/>
    <stop offset="1" stop-color="#02050a" stop-opacity=".86"/>
  </radialGradient>
  <filter id="${id('obj-sh')}" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="6"/>
  </filter>
</defs>
<rect width="1000" height="520" fill="#060d17"/>
<g clip-path="url(#${id('cam-clip')})">
  <!-- Full-bleed concrete tunnel interior with rings receding to vanishing point (500, 260) -->
  <g class="tunnel-image ip-tr">
    ${k.img(A('pipe-interior-rings'), 0, -240, 1000, 1000, { fit: 'slice', align: 'xMidYMid' })}
  </g>
  <!-- Parallax depth rings that sweep past the camera lens as depth changes -->
  <g class="pass-rings ip-tr" fill="none" stroke="#d9e2de" pointer-events="none">
    <circle class="pr-1 ip-tr" cx="500" cy="260" r="285" stroke-width="18" opacity=".18"/>
    <circle class="pr-2 ip-tr" cx="500" cy="260" r="195" stroke-width="11" opacity=".14"/>
    <circle class="pr-3 ip-tr" cx="500" cy="260" r="120" stroke-width="7" opacity=".1"/>
  </g>
  <!-- Camera LED headlamp glow on pipe walls and floor -->
  <rect class="cam-lamp-glow ip-tr" width="1000" height="520" fill="url(#${id('cam-lamp')})" style="mix-blend-mode:screen" opacity=".75"/>

  <!-- Leaf blockage grounded on the pipe invert with realistic contact shadow -->
  <g class="obj ip-tr">
    <ellipse class="obj-shadow" cx="0" cy="${(132 / leafRatio * 0.44).toFixed(0)}" rx="72" ry="16" fill="#040608" opacity=".78" filter="url(#${id('obj-sh')})"/>
    <g class="obj-in">
      ${k.img(A('pipe-leaf-blockage'), -68, -(132 / leafRatio * 0.52).toFixed(0), 136, 136 / leafRatio)}
    </g>
  </g>
  <!-- Optical lens vignette -->
  <rect width="1000" height="520" fill="url(#${id('cam-vig')})" pointer-events="none"/>
</g>

<!-- Subtle inspection camera viewfinder brackets -->
<g stroke="#7be7ff" stroke-opacity=".42" stroke-width="2.5" fill="none" pointer-events="none">
  <path d="M24 62 V24 H62 M976 62 V24 H938 M24 458 V496 H62 M976 458 V496 H938"/>
  <path d="M484 260 H494 M506 260 H516 M500 244 V254 M500 266 V276" stroke-opacity=".35" stroke-width="1.8"/>
</g>

<!-- Top camera HUD pills (positioned clear of the top-right model tag) -->
<g transform="translate(808 38)">
  <rect x="-82" y="-17" width="164" height="34" rx="17" fill="#050e1c" fill-opacity=".84" stroke="#4beeff" stroke-opacity=".38"/>
  <circle cx="56" cy="0" r="5" fill="#5ee3a1"/>
  <text x="-8" y="6" text-anchor="middle" font-size="16" font-weight="800" fill="#e6f5ff" font-family="${FONT}">מצלמת צינור</text>
</g>
<g transform="translate(106 38)">
  <rect x="-74" y="-17" width="148" height="34" rx="17" fill="#050e1c" fill-opacity=".84" stroke="#ffd166" stroke-opacity=".48"/>
  <text y="6" text-anchor="middle" font-size="18" font-weight="900" fill="#ffd166" font-family="${FONT}" class="depth-t">0 מ׳</text>
</g>

<!-- Integrated bottom cable distance ruler (0 to 5 meters) -->
<g class="distance-track" transform="translate(0 -400)">
  <rect x="255" y="446" width="490" height="52" rx="26" fill="#040c18" fill-opacity=".86" stroke="#4beeff" stroke-opacity=".3"/>
  <line x1="310" y1="472" x2="690" y2="472" stroke="#223b57" stroke-width="5" stroke-linecap="round"/>
  <line class="meter-bar ip-tr" x1="310" y1="472" x2="310" y2="472" stroke="#5ee3a1" stroke-width="5" stroke-linecap="round"/>
  ${[0, 1, 2, 3, 4, 5].map(i => {
    const cx = 310 + i * 76;
    return `<g>
      <circle class="meter-${i} ip-tr-fast" cx="${cx}" cy="472" r="15" fill="#13253a" stroke="#7fb2cf" stroke-width="2"/>
      <text x="${cx}" y="478" text-anchor="middle" font-size="15" font-weight="800" fill="#ecf8ff" font-family="${FONT}">${i}</text>
    </g>`;
  }).join('')}
</g>`, 'cam');
}

export function camUpdate(svg, s) {
  const depth = s.step;
  // Strong perspective zoom anchored on the tunnel vanishing point (500, 260) for genuine forward motion
  const scales = [1, 1.28, 1.62, 2.04];
  const scale = scales[depth] ?? (1 + depth * 0.34);
  svg.querySelector('.tunnel-image').setAttribute('transform', `translate(500 260) scale(${scale}) translate(-500 -260)`);

  // Parallax foreground ring sweep for genuine forward/backward travel through the pipe
  const pr1 = svg.querySelector('.pr-1');
  const pr2 = svg.querySelector('.pr-2');
  const pr3 = svg.querySelector('.pr-3');
  pr1.setAttribute('r', String(285 + depth * 92));
  pr1.setAttribute('opacity', String(Math.max(0.04, 0.2 - depth * 0.045)));
  pr2.setAttribute('r', String(195 + depth * 64));
  pr2.setAttribute('opacity', String(Math.min(0.24, 0.12 + depth * 0.035)));
  pr3.setAttribute('r', String(120 + depth * 42));
  pr3.setAttribute('opacity', String(Math.min(0.22, 0.08 + depth * 0.045)));

  // Leaf blockage perspective along the concrete invert
  const z = 4.4 - depth * 0.98;
  const objY = 266 + 215 / z;
  const objScale = 1.92 / z;
  svg.querySelector('.obj').setAttribute('transform', `translate(500 ${objY.toFixed(1)}) scale(${objScale.toFixed(3)})`);
  svg.querySelector('.cam-lamp-glow').setAttribute('opacity', String((0.62 + depth * 0.12).toFixed(2)));

  // Depth readout & cable progress ruler
  svg.querySelector('.depth-t').textContent = `${depth} מ׳`;
  svg.querySelector('.meter-bar').setAttribute('x2', String(310 + depth * 76));
  for (let i = 0; i <= 5; i++) {
    const c = svg.querySelector(`.meter-${i}`);
    const active = i === depth;
    const passed = i < depth;
    c.setAttribute('fill', active ? '#ffd166' : passed ? '#228761' : '#13253a');
    c.setAttribute('stroke', active ? '#fff8dc' : passed ? '#5ee3a1' : '#7fb2cf');
    c.nextElementSibling.setAttribute('fill', active ? '#10151c' : '#ecf8ff');
  }
}

// ---------- Stage 4: Decision Workbench ("מה עושים עכשיו?") ----------
export function fixScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  const pipeH = 735 / R('drain-pipe-cutaway');
  const leafTopH = 88 / R('pipe-leaf-blockage');
  const leafDeepH = 78 / R('pipe-leaf-blockage');
  return k.svg('0 0 1000 460', 'חתך חצר בית הספר והצינור התת־קרקעי לצורך השוואת אפשרויות פעולה', `${k.defs(id)}
<defs>
  <filter id="${id('ftrench')}" x="-10%" y="-15%" width="120%" height="140%">
    <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#140a04" flood-opacity=".86"/>
  </filter>
  <filter id="${id('fsoft')}" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="5"/>
  </filter>
  <linearGradient id="${id('fdark')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#04070b" stop-opacity="0"/>
    <stop offset=".28" stop-color="#04070b" stop-opacity=".9"/>
    <stop offset="1" stop-color="#030508" stop-opacity=".96"/>
  </linearGradient>
</defs>
${k.img(A('drain-ground-cutaway'), 0, 0, 1000, 460, { fit: 'slice', align: 'xMidYMin' })}

<!-- Grounded underground trench shadow + buried cutaway pipe -->
<path d="M170 244 H802 Q910 244 910 356 V460 H814 V360 Q814 328 782 328 H170Z" fill="#180c05" opacity=".72" filter="url(#${id('fsoft')})"/>
<g filter="url(#${id('ftrench')})">
  ${k.img(A('drain-pipe-cutaway'), 176, 246, 735, pipeH)}
</g>

<!-- Surface leaves by the yard opening (visible by default; cleared when testing "guess") -->
<g class="surface-leaves ip-tr">
  <ellipse cx="305" cy="224" rx="44" ry="10" fill="#0e0905" opacity=".4" filter="url(#${id('fsoft')})"/>
  ${k.img(A('pipe-leaf-blockage'), 262, 226 - leafTopH, 88, leafTopH)}
</g>

<!-- Maintenance worker standing naturally on the left grass -->
<ellipse cx="142" cy="236" rx="30" ry="6" fill="#000" opacity=".32"/>
${k.put('shared/maintenance-worker', 142, 236, 154)}

<!-- Option A effect: "מנקים את העלים בפתח" -> puddle remains, deep bend still unknown -->
<g class="rake ip-tr" opacity="0">
  <ellipse class="ip-ripple" cx="445" cy="222" rx="125" ry="16" fill="none" stroke="#8fd8ff" stroke-width="3"/>
  <path d="M675 252 H772 Q868 252 868 358 V460 H802 V362 Q802 324 764 324 H675Z" fill="url(#${id('fdark')})"/>
  <g transform="translate(835 406)">
    <g class="ip-pulse">
      <circle r="22" fill="#c74e2b" stroke="#ffd166" stroke-width="2.5"/>
      <text y="8" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" font-family="${FONT}">?</text>
    </g>
  </g>
  <g transform="translate(445 154)">
    <rect x="-102" y="-20" width="204" height="40" rx="20" fill="#9e381c" stroke="#ffb39b" stroke-width="1.8"/>
    <text y="7" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="${FONT}">השלולית עדיין נשארת</text>
  </g>
</g>

<!-- Option B effect: "קודם מבררים איפה הבעיה" -> inspection cable locates deep blockage -->
<g class="far ip-tr" opacity="0">
  <path class="ip-cable-flow" d="M210 292 H768 Q836 292 836 364 V406" fill="none" stroke="#ffd166" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="12 10"/>
  <circle cx="836" cy="408" r="32" fill="#ffd166" opacity=".24"/>
  ${k.img(A('pipe-leaf-blockage'), 797, 378, 78, leafDeepH)}
  <g transform="translate(755 156)">
    <rect x="-92" y="-20" width="184" height="40" rx="20" fill="#176d4b" stroke="#7cf2bc" stroke-width="1.8"/>
    <text y="7" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" font-family="${FONT}">מיקום החסימה ברור</text>
  </g>
  <g transform="translate(495 392)">
    <rect x="-86" y="-18" width="172" height="36" rx="18" fill="#071a30" fill-opacity=".92" stroke="#ffd166" stroke-opacity=".6"/>
    <text y="6" text-anchor="middle" font-size="17" font-weight="800" fill="#ffe6a3" font-family="${FONT}">דורש זמן וציוד</text>
  </g>
</g>`, 'fix');
}

export function fixUpdate(svg, e) {
  svg.querySelector('.rake').style.opacity = e === 'guess' ? 1 : 0;
  svg.querySelector('.far').style.opacity = e === 'check' ? 1 : 0;
  svg.querySelector('.surface-leaves').style.opacity = e === 'guess' ? .12 : 1;
}

// ---------- Stage 5: Space Climax — Vacuum shadow & robotic camera arm ----------
const MOD = { x: 86, y: 158, w: 760 };
const MOD_H = MOD.w / R('station-inspection-module');
const PANEL = { x: MOD.x + MOD.w * .15, y: MOD.y + 62, w: MOD.w * .26, h: 108 };
const ARM = { x: 896, y: 146, w: 452 };
const ARM_H = ARM.w / R('station-camera-light-arm');

export function darkScene(uid) {
  initTheme();
  const id = s => `${uid}-${s}`;
  const solW = 370;
  const solH = solW / R('station-solar-array-edge');
  return k.svg('0 0 1000 480', 'מודול של תחנת החלל בחלל: פאנל סולרי מטיל צל שחור חד על לוח השירות, וזרוע מצלמה מאירה אותו', `${k.spaceDefs(id)}
<defs>
  <radialGradient id="${id('sun-core')}" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffffff"/>
    <stop offset=".45" stop-color="#fff8d6"/>
    <stop offset=".75" stop-color="#ffe082" stop-opacity=".5"/>
    <stop offset="1" stop-color="#ffd166" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${id('earth-glow')}" cx=".5" cy="1" r=".7">
    <stop offset="0" stop-color="#38a6ff" stop-opacity=".42"/>
    <stop offset=".42" stop-color="#154d96" stop-opacity=".18"/>
    <stop offset="1" stop-color="#020816" stop-opacity="0"/>
  </radialGradient>
  <filter id="${id('wh')}"><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter>
  <filter id="${id('lamp-blur')}" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="4"/>
  </filter>
  <!-- Module silhouette mask so the vacuum shadow hugs only the hull -->
  <mask id="${id('mod-mask')}">
    <g filter="url(#${id('wh')})">${k.img(A('station-inspection-module'), MOD.x, MOD.y, MOD.w, MOD_H)}</g>
  </mask>
  <!-- Physically accurate hard-edged umbra cast by the solar array from the upper-left Sun -->
  <linearGradient id="${id('umbra-edge')}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".06" stop-color="#fff" stop-opacity="1"/>
    <stop offset=".93" stop-color="#fff" stop-opacity="1"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <mask id="${id('shadow-cut')}">
    <!-- Hard diagonal shadow band projected from solar array onto the left service panel -->
    <polygon points="155,140 432,140 472,430 192,430" fill="url(#${id('umbra-edge')})"/>
  </mask>
  <!-- Focused LED spotlight pool on the service panel surface (no air scatter in vacuum) -->
  <radialGradient id="${id('spot-pool')}" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fffbe8" stop-opacity=".46"/>
    <stop offset=".68" stop-color="#e8f6ff" stop-opacity=".2"/>
    <stop offset="1" stop-color="#e8f6ff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="${id('sun-ray')}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff8d6" stop-opacity=".14"/>
    <stop offset="1" stop-color="#fff8d6" stop-opacity="0"/>
  </linearGradient>
</defs>

<!-- Deep space starfield + subtle orbital Earth horizon glow -->
${k.spaceBg(id, 1000, 480, 31)}
<rect x="0" y="340" width="1000" height="140" fill="url(#${id('earth-glow')})"/>
<path d="M-40 486 Q500 416 1040 486" fill="none" stroke="#62ccff" stroke-width="3" opacity=".55" filter="url(#${id('lamp-blur')})"/>

<!-- Orbital Sun (upper-left) -->
<circle cx="84" cy="64" r="76" fill="url(#${id('sun-core')})"/>
<circle cx="84" cy="64" r="24" fill="#ffffff"/>
<!-- Subtle geometric sun-direction cue showing rays blocked by the solar array -->
<polygon points="102,74 445,165 420,178 96,88" fill="url(#${id('sun-ray')})" pointer-events="none"/>

<!-- Station inspection module (hero scale) -->
${k.img(A('station-inspection-module'), MOD.x, MOD.y, MOD.w, MOD_H)}

<!-- Realistic fine metallic hairline crack on the service panel (revealed under lamp light) -->
<g class="crack ip-tr-fast" opacity="0">
  <path d="M${PANEL.x + 118} ${PANEL.y + 18} l-14 21 l9 7 l-13 24 l7 10 l-11 16" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.6" fill="none" transform="translate(1.5 .5)"/>
  <path d="M${PANEL.x + 118} ${PANEL.y + 18} l-14 21 l9 7 l-13 24 l7 10 l-11 16" stroke="#11161c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="M${PANEL.x + 109} ${PANEL.y + 46} l14 8 l6 12" stroke="#161d24" stroke-width="1.8" stroke-linecap="round" fill="none"/>
</g>

<!-- Pitch-black vacuum umbra shadow across the service panel (no air = near-total darkness) -->
<g class="shadow ip-tr-fast" opacity=".97" mask="url(#${id('shadow-cut')})">
  <rect x="${MOD.x}" y="${MOD.y}" width="${MOD.w}" height="${MOD_H}" fill="#010308" mask="url(#${id('mod-mask')})"/>
</g>

<!-- Direct LED spotlight pool on the service panel when lamp is ON (physically faithful to vacuum) -->
<g class="lamp-beam ip-tr-fast" opacity="0">
  <ellipse cx="${PANEL.x + PANEL.w * .52}" cy="${PANEL.y + PANEL.h * .52}" rx="108" ry="74" fill="url(#${id('spot-pool')})" style="mix-blend-mode:screen"/>
  <!-- Subtle crisp ring around the lit inspection spot -->
  <ellipse cx="${PANEL.x + PANEL.w * .52}" cy="${PANEL.y + PANEL.h * .52}" rx="96" ry="64" fill="none" stroke="#fff7d6" stroke-opacity=".28" stroke-width="1.5"/>
</g>

<!-- Solar array edge structurally blocking sunlight from upper-left -->
<g role="img" aria-label="לוח סולרי חוסם חלק מאור השמש">
  <!-- Structural mounting strut tying the solar wing to the station -->
  <path d="M365 148 L435 174" stroke="#8f9ca6" stroke-width="7" stroke-linecap="round"/>
  <path d="M365 148 L435 174" stroke="#d9e2e8" stroke-width="2" stroke-linecap="round"/>
  <g transform="translate(88 38) rotate(13)">
    ${k.img(A('station-solar-array-edge'), 0, 0, solW, solH)}
  </g>
</g>

<!-- Robotic inspection camera & light arm mounted to right bulkhead, aimed at shadowed panel -->
<g transform="translate(${ARM.x} ${ARM.y}) scale(-1 1)">
  ${k.img(A('station-camera-light-arm'), 0, -ARM_H / 2, ARM.w, ARM_H)}
  <!-- Bright LED emitter lens glow right on the spotlight head when lamp is ON -->
  <circle class="arm-led ip-tr-fast" cx="${ARM.w - 20}" cy="24" r="14" fill="#fff9db" opacity="0" filter="url(#${id('lamp-blur')})"/>
  <circle class="arm-led-core ip-tr-fast" cx="${ARM.w - 20}" cy="24" r="6" fill="#ffffff" opacity="0"/>
</g>

<!-- Clean minimal status indicator in bottom-right corner -->
<g transform="translate(886 446)">
  <rect x="-92" y="-16" width="184" height="32" rx="16" fill="#040c18" fill-opacity=".82" stroke="#4beeff" stroke-opacity=".35"/>
  <text y="5" text-anchor="middle" font-size="15" font-weight="800" fill="#d9efff" font-family="${FONT}" class="space-status">אזור בצל מלא</text>
</g>`, 'dark');
}

export function darkUpdate(svg, s) {
  svg.querySelector('.shadow').style.opacity = s.lamp ? .18 : .97;
  svg.querySelector('.lamp-beam').style.opacity = s.lamp ? 1 : 0;
  svg.querySelector('.crack').style.opacity = s.lamp ? 1 : 0;
  svg.querySelector('.arm-led').style.opacity = s.lamp ? .95 : 0;
  svg.querySelector('.arm-led-core').style.opacity = s.lamp ? 1 : 0;
  const st = svg.querySelector('.space-status');
  if (st) st.textContent = s.lamp ? 'הלוח מואר — נמצא סדק' : 'אזור בצל מלא';
}

// Entry point of explore.html. Reads the mission id from the hash (#leak-water):
// the site's language script rewrites the query string, but keeps the hash.
import { h } from './dom.js';
import { STRINGS } from './strings.js';

// Games on the new screen (engine/story.js): what the scene does, and the words of one language only.
const STORIES = {
  'cool-comfort': () => import('../stories/cool-comfort.js'),
  'cool-drink': () => import('../stories/cool-drink.js'),
  'cool-food': () => import('../stories/cool-food.js'),
  'inspect-bridge': () => import('../stories/inspect-bridge.js'),
  'inspect-pipe': () => import('../stories/inspect-pipe.js'),
  'inspect-pole': () => import('../stories/inspect-pole.js'),
  'leak-door': () => import('../stories/leak-door.js'),
  'leak-light': () => import('../stories/leak-light.js'),
  'leak-water': () => import('../stories/leak-water.js'),
  'message-broadcast': () => import('../stories/message-broadcast.js'),
  'message-calls': () => import('../stories/message-calls.js'),
  'message-field': () => import('../stories/message-field.js'),
  'navigation-equipment': () => import('../stories/navigation-equipment.js'),
  'observe-nest': () => import('../stories/observe-nest.js'),
  'plants-greenhouse': () => import('../stories/plants-greenhouse.js'),
  'reuse-lights': () => import('../stories/reuse-lights.js')
};

// The earlier screen: every game has moved to STORIES, so nothing loads it any more.
const MISSIONS = {};

// Interactive illustrations: one picture with four marks, not a game (explainer/explainer.js), in Hebrew and Arabic.
const EXPLAINERS = new Set(['plants-roof', 'plants-vacation', 'observe-sport', 'observe-nature', 'reuse-water', 'reuse-materials']);

const root = document.getElementById('app');
const lang = document.documentElement.lang === 'ar' ? 'ar' : 'he';

// the card measures its text, so the fonts come first (a font that fails to load does not stop the page)
const fonts = sample => Promise.all(['600 35px Fredoka', '400 22px Assistant', '700 29px "Noto Sans Arabic"'].map(f => document.fonts.load(f, `${sample} 10`).catch(() => {})));

async function boot() {
  const [rawId, rawAt] = decodeURIComponent(location.hash.slice(1)).split('/');
  const id = rawId.replace(/[^a-z0-9-]/g, '');
  const startAt = Math.max(0, parseInt(rawAt, 10) || 0);   // #id/3 opens at stage 3 (index from 0); used by tests
  if (Object.hasOwn(STORIES, id)) {
    const [{ runStory }, story, words, ui] = await Promise.all([import('./story.js'), STORIES[id](), import(`../content/${lang}/${id}.js`), import(`../content/${lang}/ui.js`)]);
    document.title = `${words.default.title} | SPIN-OFF`;
    await fonts(words.default.scenes.opening[0].text);
    runStory(story.default, words.default, { root, lang, ui: ui.default, startAt });
    return;
  }
  if (EXPLAINERS.has(id)) {
    const [{ runExplainer }, cfg, words, ui] = await Promise.all([import('../explainer/explainer.js'), import(`../explainers/${id}.js`), import(`../explainers/${lang}/${id}.js`), import(`../content/${lang}/ui.js`)]);
    document.title = `${words.default.opening.title} | SPIN-OFF`;
    await fonts(words.default.opening.text);
    await runExplainer(cfg.default, words.default, { root, lang, ui: ui.default, id });
    return;
  }
  const load = lang === 'he' && MISSIONS[id];
  if (!load) return notFound();
  const [{ runMission }, { default: mission }] = await Promise.all([import('./mission.js'), load()]);
  document.title = `${mission.title} · משימת חקר | SPIN-OFF`;
  runMission(mission, { root, lang, startAt });
}

// a game that is not in Arabic yet: back to the Arabic magazine, there is no approved sentence to show
function notFound() {
  if (lang === 'ar') { location.replace('challenges.html?lang=ar'); return; }
  const t = STRINGS.he;
  root.replaceChildren(h('div', { class: 'not-found' }, h('p', {}, t.notFound), h('a', { class: 'btn btn-primary', href: 'challenges.html' }, t.toChallenges)));
}

window.addEventListener('hashchange', () => location.reload());
boot().catch(err => {
  console.error(err);
  notFound();
});

// Entry point of explore.html. Reads the mission id from the hash (#leak-water):
// the site's language script rewrites the query string, but keeps the hash.
import { h } from './dom.js';
import { STRINGS } from './strings.js';

// Games on the new screen (engine/story.js): what the scene does, and the words of one language only.
const STORIES = {
  'observe-nest': () => import('../stories/observe-nest.js')
};

// Games still on the earlier screen; each one moves to STORIES when it is converted.
const MISSIONS = {
  'leak-water': () => import('../missions/he/leak-water.js'),
  'navigation-equipment': () => import('../missions/he/navigation-equipment.js'),
  'cool-drink': () => import('../missions/he/cool-drink.js'),
  'cool-comfort': () => import('../missions/he/cool-comfort.js'),
  'cool-food': () => import('../missions/he/cool-food.js'),
  'inspect-bridge': () => import('../missions/he/inspect-bridge.js'),
  'inspect-pipe': () => import('../missions/he/inspect-pipe.js'),
  'inspect-pole': () => import('../missions/he/inspect-pole.js'),
  'leak-door': () => import('../missions/he/leak-door.js'),
  'leak-light': () => import('../missions/he/leak-light.js'),
  'message-broadcast': () => import('../missions/he/message-broadcast.js'),
  'message-calls': () => import('../missions/he/message-calls.js'),
  'message-field': () => import('../missions/he/message-field.js'),
  'plants-greenhouse': () => import('../missions/he/plants-greenhouse.js'),
  'reuse-lights': () => import('../missions/he/reuse-lights.js')
};

// interactive illustrations: one picture with discovery points, not a game (explainer/explainer.js)
const EXPLAINERS = {
  'plants-roof': () => import('../explainers/he/plants-roof.js'),
  'plants-vacation': () => import('../explainers/he/plants-vacation.js'),
  'observe-sport': () => import('../explainers/he/observe-sport.js'),
  'observe-nature': () => import('../explainers/he/observe-nature.js'),
  'reuse-water': () => import('../explainers/he/reuse-water.js'),
  'reuse-materials': () => import('../explainers/he/reuse-materials.js')
};

const root = document.getElementById('app');
const lang = document.documentElement.lang === 'ar' ? 'ar' : 'he';

async function boot() {
  const [rawId, rawAt] = decodeURIComponent(location.hash.slice(1)).split('/');
  const id = rawId.replace(/[^a-z0-9-]/g, '');
  const startAt = Math.max(0, parseInt(rawAt, 10) || 0);   // #id/3 opens at stage 3 (index from 0); used by tests
  if (Object.hasOwn(STORIES, id)) {
    const [{ runStory }, story, words, ui] = await Promise.all([import('./story.js'), STORIES[id](), import(`../content/${lang}/${id}.js`), import(`../content/${lang}/ui.js`)]);
    document.title = `${words.default.title} | SPIN-OFF`;
    // the card measures its text, so the fonts come first (a font that fails to load does not stop the game)
    const sample = words.default.scenes.opening[0].text;
    await Promise.all(['600 35px Fredoka', '400 22px Assistant', '400 22px "Noto Sans Arabic"'].map(f => document.fonts.load(f, `${sample} 10`).catch(() => {})));
    runStory(story.default, words.default, { root, lang, ui: ui.default, startAt });
    return;
  }
  if (EXPLAINERS[id] && lang === 'he') {
    const [{ runExplainer }, cfg] = await Promise.all([import('../explainer/explainer.js'), EXPLAINERS[id]()]);
    document.title = `${cfg.default.title} · המחשה אינטראקטיבית | SPIN-OFF`;
    runExplainer(cfg.default, { root });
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

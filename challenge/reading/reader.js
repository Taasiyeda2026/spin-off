(() => {
  const url = new URL(location.href);
  const article = document.querySelector('article');
  const lang = document.documentElement.lang;
  const id = url.pathname.split('/').pop().replace(/\.html$/, '');
  const full = url.searchParams.get('view') === 'full' || url.hash === '#sources';
  const labels = lang === 'ar'
    ? ['في الفضاء أيضًا', 'تحدّينا', 'لقراءة المقال الكامل والتعمّق', 'العودة إلى الملخص', 'العودة إلى المجلة']
    : ['גם בחלל', 'האתגר שלנו', 'לכתבה המלאה ולהעמקה', 'חזרה לתקציר', 'חזרה למגזין'];

  // Distinguish the six interactive illustrations from playable missions.
  const explainers = new Set(['plants-roof', 'plants-vacation', 'observe-sport', 'observe-nature', 'reuse-water', 'reuse-materials']);
  if (lang === 'he' && explainers.has(id)) {
    const entry = document.querySelector('a.explore-entry');
    if (entry) {
      entry.classList.add('explore-entry--explainer');
      entry.textContent = 'להמחשה אינטראקטיבית';
    }
  }

  const copy = window.articleSummaries?.find(item => item.id === id)?.[lang];
  if (!copy) return;
  const magazine = article.querySelector('.kicker a');
  const cover = article.querySelector('.article-figure img');
  if (!magazine || !cover) return;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  const mode = element('a', labels[full ? 3 : 2], 'mode-link');
  url.hash = '';
  if (full) url.searchParams.delete('view');
  else url.searchParams.set('view', 'full');
  mode.href = url.href;
  if (full) {
    article.querySelector('.kicker').append(mode.cloneNode(true));
    article.querySelector('.next').append(mode);
    return;
  }

  const back = element('a', labels[4]);
  back.href = magazine.href;
  const actions = element('nav', '', 'reader-actions');
  actions.append(mode, back);
  const brief = element('article', '', 'brief');
  const story = element('div', '', 'story');
  story.append(cover.cloneNode(), element('p', copy.story));
  brief.append(element('h1', copy.title), story);
  for (const [key, label] of [['space', labels[0]], ['challenge', labels[1]]]) {
    const section = element('section', '', key === 'space' ? 'space' : 'question');
    section.append(element('h2', label), element('p', copy[key]));
    brief.append(section);
  }
  brief.append(actions);
  article.replaceWith(brief);
})();

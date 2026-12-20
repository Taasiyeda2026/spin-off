(() => {
  const url = new URL(location.href);
  const article = document.querySelector('article');
  const lang = document.documentElement.lang;
  const id = url.pathname.split('/').pop().replace(/\.html$/, '');
  const full = url.searchParams.get('view') === 'full' || url.hash === '#sources';
  const labels = lang === 'ar'
    ? ['في الفضاء أيضًا', 'تحدّينا', 'المقال الكامل', 'الملخص', 'المجلة']
    : ['גם בחלל', 'האתגר שלנו', 'לכתבה המלאה', 'לתקציר', 'למגזין'];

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

  const mini = lang === 'ar'
    ? { explore: 'فضاء البحث', explain: 'محاكاة تفاعلية', sources: 'المصادر', next: 'المقال التالي' }
    : { explore: 'למרחב החקר', explain: 'להמחשה', sources: 'מקורות', next: 'לכתבה הבאה' };
  const entryLink = document.querySelector('a.explore-entry');
  if (entryLink) entryLink.textContent = explainers.has(id) ? mini.explain : mini.explore;
  const mode = element('a', labels[full ? 3 : 2], 'mode-link');
  url.hash = '';
  if (full) url.searchParams.delete('view');
  else url.searchParams.set('view', 'full');
  mode.href = url.href;
  if (full) {
    const next = article.querySelector('.next');
    const entry = document.querySelector('a.explore-entry');
    if (entry && next) {
      const oldNav = entry.closest('nav');
      next.prepend(entry);
      if (oldNav && !oldNav.children.length) oldNav.remove();
    }
    if (next) {
      next.prepend(mode);
      for (const link of next.querySelectorAll('a')) {
        if (link === mode || link === entry) continue;
        const target = new URL(link.href);
        const original = link.textContent.trim();
        if (target.hash === '#sources') link.textContent = mini.sources;
        else if (target.pathname.endsWith('/challenges.html')) link.textContent = labels[4];
        else if (target.pathname.endsWith('.html')) {
          link.textContent = mini.next;
          link.title = original;
          link.setAttribute('aria-label', original);
        }
      }
    }
    // Group only contiguous paragraphs; never move text across a heading.
    const prose = article.querySelector('.prose');
    const intro = article.querySelector('.article-figure');
    if (prose && intro && intro.nextElementSibling === prose) {
      const paragraphs = [];
      for (let node = prose.firstElementChild; node && node.tagName === 'P'; node = node.nextElementSibling) paragraphs.push(node);
      if (paragraphs.length) {
        const row = element('div', '', 'article-intro');
        const copyBlock = element('div');
        paragraphs[0].before(row);
        row.append(copyBlock, intro);
        copyBlock.append(...paragraphs);
      }
    }
    for (const figure of article.querySelectorAll('.prose > figure.detail')) {
      const paragraphs = [];
      for (let node = figure.nextElementSibling; node && node.tagName === 'P'; node = node.nextElementSibling) paragraphs.push(node);
      if (!paragraphs.length) continue;
      const row = element('div', '', 'article-detail-row');
      const copyBlock = element('div');
      figure.before(row);
      row.append(copyBlock, figure);
      copyBlock.append(...paragraphs);
    }
    return;
  }

  const back = element('a', labels[4], 'reader-back');
  back.href = magazine.href;
  const actions = element('nav', '', 'reader-actions');
  const entry = document.querySelector('a.explore-entry');
  actions.append(mode);
  if (entry) {
    const oldNav = entry.closest('nav');
    actions.append(entry);
    if (oldNav && !oldNav.children.length) oldNav.remove();
  }
  actions.append(back);
  const brief = element('article', '', 'brief');
  const story = element('div', '', 'story');
  story.append(cover.cloneNode(), element('p', copy.story));
  const kicker = article.querySelector('.kicker');
  if (kicker) brief.append(kicker.cloneNode(true));
  brief.append(element('h1', copy.title), story);
  const storyText = element('div', '', 'story-text');
  storyText.append(story.querySelector('p'));
  story.append(storyText);
  for (const [key, label] of [['space', labels[0]], ['challenge', labels[1]]]) {
    const section = element('section', '', key === 'space' ? 'space' : 'question');
    section.append(element('h2', label), element('p', copy[key]));
    if (key === 'space') storyText.append(section);
    else brief.append(section);
  }
  brief.append(actions);
  article.replaceWith(brief);
})();

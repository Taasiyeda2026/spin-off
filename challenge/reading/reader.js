(() => {
  const url = new URL(location.href);
  const article = document.querySelector('article');
  const lang = document.documentElement.lang;
  const id = url.pathname.split('/').pop().replace(/\.html$/, '');
  const topic = id.split('-')[0];
  const toSources = url.hash === '#sources';
  const full = url.searchParams.get('view') === 'full' || toSources;
  const labels = lang === 'ar'
    ? { space: 'في الفضاء أيضًا', challenge: 'تحدّينا', full: 'قراءة المقال الكامل', brief: 'الملخص', back: 'العودة إلى المجالات', explore: 'ننطلق للاستكشاف', explain: 'محاكاة تفاعلية' }
    : { space: 'גם בחלל', challenge: 'האתגר שלנו', full: 'לכתבה המלאה', brief: 'לתקציר', back: 'חזרה לתחומים', explore: 'יוצאים לחקור', explain: 'להמחשה' };
  const icons = {
    observe: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>',
    cool: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v8"/>',
    inspect: '<circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5"/>',
    leak: '<path d="M12 4l9 16H3zM12 10v4M12 17v.1"/>',
    message: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/>',
    navigation: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>',
    plants: '<path d="M12 21v-9M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-4 3-6 7-6 0 4-3 6-7 6z"/>',
    reuse: '<path d="M20 12a8 8 0 0 1-14.5 4.6M4 12a8 8 0 0 1 14.5-4.6M18.5 3v4.5H14M5.5 21v-4.5H10"/>'
  };

  // Six articles lead to an interactive illustration rather than a playable mission.
  const explainers = new Set(['plants-roof', 'plants-vacation', 'observe-sport', 'observe-nature', 'reuse-water', 'reuse-materials']);

  const copy = window.articleSummaries?.find(item => item.id === id)?.[lang];
  const kicker = article?.querySelector('.kicker');
  const magazine = kicker?.querySelector('a');
  const cover = article?.querySelector('.article-figure img');
  if (!copy || !magazine || !cover) return;
  document.body.dataset.topic = topic;

  function element(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  }
  function link(text, href, className) {
    const node = element('a', className, text);
    node.href = href;
    return node;
  }

  // Top bar reads: logo, language, back.
  const topbar = document.querySelector('.topbar');
  const brand = topbar?.querySelector('.brand');
  const quick = topbar?.querySelector('.quick-links');
  if (brand && quick) {
    topbar.prepend(brand);
    topbar.append(quick);
  }

  const tag = element('div', 'kicker', kicker.textContent.split('/').pop().trim());
  if (icons[topic]) tag.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[topic]}</svg>`);
  const heroCopy = element('div', 'hero-copy', tag);
  const hero = element('header', 'hero', element('div', 'hero-inner', heroCopy));

  // The way into the challenge sits inside its card; some articles have none.
  const entry = document.querySelector('a.explore-entry');
  if (entry) {
    const oldNav = entry.closest('nav');
    entry.textContent = explainers.has(id) ? labels.explain : labels.explore;
    entry.classList.toggle('explore-entry--explainer', explainers.has(id));
    entry.remove();
    if (oldNav && !oldNav.children.length) oldNav.remove();
  }
  function fillChallenge(section) {
    const box = element('div', '', ...section.children);
    if (entry) box.append(entry);
    section.append(box);
  }

  url.hash = '';
  if (full) url.searchParams.delete('view');
  else url.searchParams.set('view', 'full');
  const mode = link(full ? labels.brief : labels.full, url.href, 'mode-link');
  const back = link(labels.back, magazine.href, 'reader-back');

  if (full) showArticle();
  else showSummary();

  function showArticle() {
    kicker.remove();
    heroCopy.append(...article.querySelectorAll(':scope > h1, :scope > .lead'));
    hero.firstElementChild.append(article.querySelector('.article-figure'));
    article.prepend(hero);

    const prose = article.querySelector('.prose');
    // One reading column with every paragraph in its order; pictures and findings fill the column beside it.
    const text = element('div', 'story-text');
    const side = element('div', 'story-side');
    const space = prose.querySelector(':scope > .space');
    const story = [...prose.children].slice(0, [...prose.children].findIndex(n => n.matches('.space, .question, .next')));
    for (const node of story) (node.matches('figure.detail, .findings') ? side : text).append(node);
    prose.prepend(element('div', 'story-grid', text, side));

    if (space) {
      const comparison = space.querySelector('.comparison');
      const words = element('div', 'space-text', ...[...space.children].filter(n => n !== comparison && n.id !== 'sources'));
      const pair = comparison?.querySelector('.pair');
      const pictures = element('div', 'space-pictures', ...(pair ? [pair] : []));
      if (comparison) {
        pictures.append(...comparison.querySelectorAll(':scope > .detail'));
        words.append(comparison);
      }
      space.prepend(element('div', 'space-grid', words, pictures));
    }

    const question = prose.querySelector('.question');
    if (question) fillChallenge(question);

    const next = prose.querySelector('.next');
    if (next) {
      const nextArticle = [...next.querySelectorAll('a')].find(a => a.getAttribute('href') !== '#sources' && !new URL(a.href).pathname.endsWith('/challenges.html'));
      if (nextArticle) {
        nextArticle.textContent = nextArticle.textContent.split('·')[0].replace('←', '').trim();
        nextArticle.classList.add('next-article');
      }
      next.replaceChildren(...(nextArticle ? [nextArticle] : []), element('div', 'small-links', mode, back));
    }

    const sources = document.getElementById('sources');
    if (sources) {
      const title = sources.firstChild.textContent.replace('·', '').trim();
      sources.replaceChildren(element('strong', '', title), ...sources.querySelectorAll('a'));
      article.append(sources);
      if (toSources) {
        const show = () => sources.scrollIntoView();
        show();
        addEventListener('load', show, { once: true });
      }
    }
  }

  function showSummary() {
    heroCopy.append(element('h1', '', copy.title), element('p', 'story', copy.story));
    hero.firstElementChild.append(cover.cloneNode());
    const question = element('section', 'question', element('h2', '', labels.challenge), element('p', '', copy.challenge));
    fillChallenge(question);
    article.replaceWith(element('article', 'brief',
      hero,
      element('div', 'brief-body',
        element('section', 'space', element('h2', '', labels.space), element('p', '', copy.space)),
        question),
      element('nav', 'reader-actions', mode, back)));
  }
})();

(() => {
  const url = new URL(location.href);
  // Preserve each destination's language, fragment and explicit parameters.
  for (const link of document.querySelectorAll('a[href]')) {
    const target = new URL(link.href);
    if (!target.pathname.includes('/challenge/') || target.origin !== url.origin || link.getAttribute('href').startsWith('#')) continue;
    for (const key of new Set(url.searchParams.keys())) {
      if (key === 'lang' || target.searchParams.has(key)) continue;
      if (key === 'view' && !link.closest('.lang-switch')) continue;
      for (const value of url.searchParams.getAll(key)) target.searchParams.append(key, value);
    }
    if (link.closest('.lang-switch') && url.hash === '#sources') {
      target.searchParams.set('view', 'full');
      target.hash = url.hash;
    }
    link.href = target;
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register(new URL('../magazine-sw.js', document.currentScript.src))
      .catch(error => console.warn('Magazine offline support unavailable', error));
  }
})();

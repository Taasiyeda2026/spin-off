// Line icons shared by all spaces (24×24, stroke = currentColor).
const P = {
  drop: '<path d="M12 3s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5" opacity=".6"/>',
  arrow: '<path d="M5 19 19 5M10 5h9v9"/>',
  person: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  plant: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7ZM12 14c0-3-2.5-5.5-6-5.5 0 3 2.5 5.5 6 5.5Z"/><path d="M7 21h10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  cloud: '<path d="M7 16a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.6 1.5A3.3 3.3 0 0 1 17 16Z"/><path d="M8 19l-1 2M12 19l-1 2M16 19l-1 2"/>',
  bucket: '<path d="M5 8h14l-1.6 12H6.6Z"/><path d="M7 8a5 5 0 0 1 10 0"/><path d="M19 11c1.6.4 2.2 1.6 1.8 3"/>',
  tap: '<path d="M4 9h9a3 3 0 0 1 3 3v2"/><path d="M8 6v3M5 6h6"/><path d="M16 17.5s-1.5 1.7-1.5 2.7a1.5 1.5 0 0 0 3 0c0-1-1.5-2.7-1.5-2.7Z"/>',
  pipe: '<path d="M3 9h10a4 4 0 0 1 4 4v8M3 14h10"/><path d="M13 21h8"/><path d="M8 9v5" opacity=".5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7 2.5 13a2.5 2.5 0 0 0 5 0Zm14 0-2.5 6a2.5 2.5 0 0 0 5 0Z"/>',
  satellite: '<path d="M8.5 8.5 15.5 15.5"/><rect x="9.6" y="9.6" width="4.8" height="4.8" rx=".8" transform="rotate(45 12 12)"/><path d="M4.2 7.7 7.7 4.2l3 3-3.5 3.5ZM16.3 19.8l3.5-3.5-3-3-3.5 3.5Z"/><path d="M17 4a3 3 0 0 1 3 3"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  question: '<path d="M9.2 9a3 3 0 1 1 4.3 2.7c-1 .5-1.5 1.2-1.5 2.3"/><circle cx="12" cy="18" r=".6" fill="currentColor"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5A6.5 6.5 0 0 1 10.5 21 5 5 0 0 1 6 18l-2.4-4a1.5 1.5 0 0 1 2.4-1.8L8 14"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>',
  article: '<path d="M6 3h9l4 4v14H6Z"/><path d="M9 11h7M9 15h7M9 7h3"/>',
  case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/><path d="M11 12v2h2v-2"/>',
  bolt: '<path d="M13 2 5 13h6l-1 9 8-11h-6Z"/>',
  gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-5"/><circle cx="12" cy="17" r="1.3" fill="currentColor"/>',
  thermo: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0Z"/><path d="M12 9v7"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>'
};

export function iconSvg(name, cls = 'ico') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[name] || P.question}</svg>`;
}

export function icon(name, cls) {
  const t = document.createElement('template');
  t.innerHTML = iconSvg(name, cls);
  return t.content.firstChild;
}

// המחשה אינטראקטיבית: שימוש חכם במים. מקור התוכן: challenge/reuse-water.html (״שימוש חכם במים״).
// לא נקבע כמה להשקות: ההמחשה מראה מה רואים מבחוץ, מה בעומק, ומה לוח קבוע לא יודע.
const A = n => `assets/reuse-water/game/${n}.webp`;
const MAIN = A('community-garden-after-rain');
const ripples = [[52, 70], [60, 84], [55, 94], [64, 62]].map(([x, y], i) => `<ellipse class="xp-ping" cx="${x}" cy="${y}" rx="3" ry="1.2" fill="none" stroke="#bff4ff" stroke-width=".5" style="animation-delay:${i * .4}s"/>`).join('');
const rain = Array.from({ length: 26 }, (_, i) => `<line x1="${(i * 37) % 100}" y1="${(i * 23) % 40}" x2="${(i * 37) % 100 - 1.2}" y2="${(i * 23) % 40 + 7}" stroke="#bff4ff" stroke-width=".35" opacity=".7"/>`).join('');
const days = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];
const week = (water, hot) => `<rect x="18" y="4" width="64" height="15" rx="2" fill="#081a33" opacity=".88"/>${days.map((d, i) => `<rect x="${20 + i * 8.8}" y="6" width="7.4" height="11" rx="1.2" fill="${hot ? '#7a3b1e' : '#13314f'}" stroke="#4beeff" stroke-width=".2"/><text x="${23.7 + i * 8.8}" y="10.2" font-size="2.8" text-anchor="middle" fill="#cfe6ff" font-family="Heebo, Arial">${d}</text>${water.includes(i) ? `<circle cx="${23.7 + i * 8.8}" cy="14" r="1.5" fill="#5be4ff"/>` : ''}`).join('')}`;
export default {
  id: 'reuse-water',
  domainName: 'חיסכון במשאבים',
  title: 'ירד גשם בלילה. אז למה משקים שוב?',
  instruction: 'געו בכל סימן וגלו מה צריך לדעת לפני שמשקים.',
  article: 'reuse-water.html',
  domainHub: 'challenge-reuse.html',
  image: { src: MAIN, alt: 'גינה קהילתית אחרי גשם: ערוגות ירקות ושביל עם שלוליות' },
  start: 'געו בסימנים שעל התמונה: גשם, עומק האדמה, עלים ולוח ההשקיה.',
  points: [
    { id: 'rain', label: 'אחרי הגשם', at: [57, 46], arrow: 'down', area: [42, 50, 30, 50],
      fxSvg: `${rain}${ripples}`,
      shots: [{ src: MAIN, alt: 'שלוליות על השביל אחרי הגשם', cap: 'שלוליות על השביל', lens: { pos: '58% 80%', zoom: 2.2 } }],
      text: 'בלילה ירד גשם, ועל השביל יש שלוליות. ובכל זאת, בבוקר המערכת השקתה שוב, כי כך כתוב בלוח.' },
    { id: 'depth', label: 'מה יש בעומק?', at: [20, 50], arrow: 'down', area: [0, 56, 44, 44],
      fxSvg: '<path d="M22 64 V94" stroke="#ffd36b" stroke-width=".8" stroke-dasharray="2 1.5"/><path d="M19.5 90 L22 95 L24.5 90" fill="none" stroke="#ffd36b" stroke-width=".8"/>',
      tabsLabel: 'השוו את האדמה בעומק',
      tabs: [
        { label: 'ערוגה א׳', badge: 'לח ליד השורשים', shot: { src: A('moist-garden-bed-cutaway'), alt: 'חתך של ערוגה: אדמה כהה ולחה ליד השורשים', cap: 'חתך של ערוגה א׳' },
          text: 'בערוגה הזאת המים נשארו באדמה, ליד השורשים.' },
        { label: 'ערוגה ב׳', badge: 'יבש בעומק', shot: { src: A('dry-garden-bed-cutaway'), alt: 'חתך של ערוגה: אדמה בהירה ויבשה ליד השורשים', cap: 'חתך של ערוגה ב׳' },
          text: 'כאן המים חלחלו מהר, והאדמה בעומק יבשה. אותו גשם, תנאים אחרים לשורשים.' }
      ] },
    { id: 'leaf', label: 'עלה שמוט?', at: [86, 24], arrow: 'down', area: [66, 28, 34, 46],
      fxSvg: '<circle cx="84" cy="48" r="9" fill="none" stroke="#ffd36b" stroke-width=".7" stroke-dasharray="2 1.5"/><text x="84" y="51.5" font-size="9" font-weight="900" text-anchor="middle" fill="#ffd36b" font-family="Heebo, Arial">?</text>',
      shots: [{ src: MAIN, alt: 'עלי צמחים בערוגה הימנית', cap: 'העלים מקרוב', lens: { pos: '86% 45%', zoom: 2 } }],
      text: '״הוא צמא!״ צעק מישהו. אבל מראה של עלה אינו מדידה של מים. עלה משתנה גם מחום, מרוח או מסיבה אחרת.' },
    { id: 'week', label: 'לוח ההשקיה', at: [12, 12], arrow: 'down', area: [0, 0, 100, 100],
      tabsLabel: 'אותו לוח, שבועות שונים',
      tabs: [
        { label: 'שבוע קריר', badge: 'משקים: א׳, ג׳, ה׳', fxSvg: week([0, 2, 4], false), text: 'הלוח זוכר את השגרה: שלוש פעמים בשבוע.' },
        { label: 'גל חום', badge: 'אותו לוח בדיוק', fxSvg: week([0, 2, 4], true), text: 'בגל חום האדמה מתייבשת מהר יותר. הלוח לא יודע שירד גשם, וגם לא שבא חום.' }
      ] },
  ],
  found: (n, all) => `גיליתם ${n} מתוך ${all}`,
  done: 'גיליתם את כל הנקודות!',
  open: 'מה הייתם רוצים לדעת לפני שמחליטים להשקות ערוגה?',
  back: 'חזרה לכתבה',
  more: 'נושאים נוספים בתחום'
};

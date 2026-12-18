// המחשה אינטראקטיבית: שימוש חוזר במשאבים. מקור התוכן: challenge/reuse-materials.html (״שימוש חוזר במשאבים״).
// כל נקודה מניחה את החומרים על שולחן הסדנה או מסמנת אזור; לא מוצעת שיטת מיון מוכנה.
const A = n => `assets/reuse-materials/game/${n}.webp`;
const GOOD = A('reusable-materials'), BAD = A('unusable-materials');
const q = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#ffb400" stroke="#2a1a00" stroke-width=".3"/><text x="${x}" y="${y + 1.5}" font-size="4.2" font-weight="900" text-anchor="middle" fill="#2a1a00" font-family="Heebo, Arial">?</text>`;
export default {
  id: 'reuse-materials',
  domainName: 'חיסכון במשאבים',
  title: 'הקרטון הזה כמעט נזרק. מי עוד צריך אותו?',
  instruction: 'געו בכל סימן וגלו מה בודקים לפני שמשתמשים שוב בחומר.',
  article: 'reuse-materials.html',
  domainHub: 'challenge-reuse.html',
  image: { src: A('makers-workshop-background'), alt: 'חדר סדנה: מדפים עם ארגזים וכלים ושולחן עבודה ריק' },
  start: 'געו בסימנים: השאריות, הבדיקה, הארגזים והבטיחות.',
  points: [
    { id: 'left', label: 'שאריות על השולחן', at: [50, 58], arrow: 'down', area: [8, 58, 84, 34],
      layers: [{ src: GOOD, x: 14, y: 50, w: 32 }, { src: BAD, x: 56, y: 52, w: 30 }],
      tabsLabel: 'השוו בין השאריות',
      tabs: [
        { label: 'אפשר שוב', badge: 'נקי · שלם · יציב', shot: { src: GOOD, alt: 'קרטון, גלילי נייר, בד ובקבוקי פלסטיק נקיים', cap: 'שאריות שלמות ונקיות' },
          text: 'קרטון עבה, גלילים, בד ופלסטיק נקי. הם כמעט שלמים, ואפשר לבנות מהם שוב.' },
        { label: 'לא לשימוש', badge: 'רטוב · קרוע · מלוכלך', shot: { src: BAD, alt: 'קרטון רטוב וקרוע, נייר מלוכלך וכוס סדוקה', cap: 'שאריות פגומות' },
          text: 'קרטון רטוב מדבק, נייר קרוע וכוס סדוקה. לא כל מה שנשאר הוא ״חומר שימושי״.' }
      ] },
    { id: 'test', label: 'מה בודקים?', at: [24, 62], arrow: 'down', area: [10, 50, 40, 40],
      layers: [{ src: GOOD, x: 14, y: 50, w: 32 }],
      tabsLabel: 'תכונות של חומר',
      tabs: [
        { label: 'חוזק', badge: 'מחזיק צורה?', shot: { src: GOOD, alt: 'קרטון עבה מקרוב', cap: 'קרטון', lens: { pos: '35% 25%', zoom: 1.9 } },
          text: 'קרטון עבה יציב. חתיכה צבעונית יפה יכולה להתקפל בקלות. בוחרים לפי חוזק, לא לפי צבע.' },
        { label: 'גמישות', badge: 'אפשר לקפל?', shot: { src: GOOD, alt: 'רצועות בד מקרוב', cap: 'בד', lens: { pos: '25% 75%', zoom: 1.9 } },
          text: 'בד מתקפל ומתעטף. הוא מתאים לעבודה אחרת מקרטון.' },
        { label: 'ניקיון', badge: 'נקי ויבש?', shot: { src: GOOD, alt: 'קופסאות פלסטיק נקיות מקרוב', cap: 'פלסטיק', lens: { pos: '82% 70%', zoom: 1.9 } },
          text: 'פלסטיק נקי ויבש אפשר לשמור. חומר שסופג לחות עלול להיהרס במחסן.' }
      ] },
    { id: 'box', label: 'קופסה אחת גדולה?', at: [50, 8], arrow: 'down', area: [30, 0, 62, 30],
      fxSvg: `${q(41, 10)}${q(61, 10)}${q(83, 10)}`,
      shots: [{ src: A('makers-workshop-background'), alt: 'ארגזים סגורים על המדף העליון', cap: 'מה יש בארגזים?', lens: { pos: '62% 8%', zoom: 2 } }],
      text: 'פעם שמרו הכול בקופסה אחת, ואיש לא מצא חתיכה ישרה וחזקה בזמן. לשמור זה לא מספיק: צריך לדעת מה יש, כמה ובאיזה מצב.' },
    { id: 'safe', label: 'בטוח לשימוש?', at: [76, 62], arrow: 'down', area: [54, 50, 36, 40],
      layers: [{ src: BAD, x: 56, y: 52, w: 30 }],
      fxSvg: '<rect x="55" y="52" width="33" height="36" rx="2" fill="none" stroke="#ff8a7a" stroke-width=".8" stroke-dasharray="2 1.5"/>',
      shots: [{ src: BAD, alt: 'שברי פלסטיק וקרטון מלוכלך מקרוב', cap: 'רק מבוגר מפנה', lens: { pos: '60% 60%', zoom: 1.7 } }],
      text: 'חומר חד, שבור או מלוכלך לא שומרים. מבוגר מפנה אותו. ושימוש חוזר אינו מחזור: במחזור החומר עובר עיבוד.' }
  ],
  found: (n, all) => `גיליתם ${n} מתוך ${all}`,
  done: 'גיליתם את כל הנקודות!',
  open: 'מה חשוב לבדוק לפני שמשתמשים שוב בחומר?',
  back: 'חזרה לכתבה',
  more: 'נושאים נוספים בתחום'
};

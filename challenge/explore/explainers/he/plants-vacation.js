// המחשה אינטראקטיבית: השתילים בחופשה. מקור התוכן: challenge/plants-vacation.html (״השתילים בחופשה״).
const A = n => `assets/plants-vacation/game/${n}.webp`;
const BEFORE = { src: A('vacation-plants-before'), alt: 'שלושה עציצים בתחילת החופשה: עלים זקופים ואדמה כהה', cap: 'לפני' };
const AFTER = { src: A('vacation-plants-after'), alt: 'אותם עציצים אחרי החופשה: בעציץ הגדול העלים שמוטים והאדמה סדוקה', cap: 'אחרי' };
export default {
  id: 'plants-vacation',
  domainName: 'צמחים וחקלאות',
  title: 'הצמחים לא יודעים שהתחילה חופשה',
  instruction: 'געו בכל סימן וגלו מה קורה בכיתה כשאף אחד לא שם.',
  article: 'plants-vacation.html',
  domainHub: 'challenge-plants.html',
  image: { src: A('vacation-classroom'), alt: 'כיתה ריקה בחופשה, עם עציצים ליד החלון ועל השולחנות' },
  start: 'געו בסימנים שעל התמונה ובדקו מה קרה לכל עציץ במהלך החופשה.',
  points: [
    { id: 'start', label: 'תחילת החופשה', at: [22, 39], arrow: 'down', area: [10, 28, 27, 36],
      shots: [BEFORE],
      text: 'הכיתה יוצאת לעשרה ימים. צוות בית הספר מטפל בצמחים, אבל אף אחד לא מסתכל עליהם כל הזמן.' },
    { id: 'time', label: 'הזמן חולף', at: [48, 17], arrow: 'down', area: [4, 5, 47, 48], fx: 'time',
      swap: { before: BEFORE, after: AFTER },
      text: 'עשרה ימים עוברים. האור מהחלון, החום בחדר והאדמה משתנים, גם כשהכיתה ריקה. החליפו בין לפני ואחרי.' },
    { id: 'change', label: 'מה השתנה?', at: [91, 39], arrow: 'down', area: [77, 28, 21, 39],
      tabsLabel: 'בדקו כל עציץ בנפרד',
      tabs: [
        { label: 'העציץ הגדול', badge: 'עלים שמוטים · אדמה סדוקה',
          shot: { src: A('vacation-plants-after'), alt: 'תקריב לעציץ הגדול אחרי החופשה', cap: 'העציץ הגדול אחרי 10 ימים', lens: { pos: '18% 55%', zoom: 2.0 } },
          text: 'העלים שמוטים והאדמה סדוקה. אולי חסרו מים, אבל גם האור והחום השתנו — ומתי זה התחיל? אין לדעת.' },
        { label: 'העציץ האמצעי', badge: 'כמעט ללא שינוי נראה לעין',
          shot: { src: A('vacation-plants-after'), alt: 'תקריב לעציץ האמצעי אחרי החופשה', cap: 'העציץ האמצעי אחרי 10 ימים', lens: { pos: '50% 62%', zoom: 2.3 } },
          text: 'העלים העבים שומרים מים טוב יותר, ולכן אחרי עשרה ימים הוא נראה כמעט אותו הדבר.' },
        { label: 'העציץ הפורח', badge: 'פרחים ועלים נפולים חלקית',
          shot: { src: A('vacation-plants-after'), alt: 'תקריב לעציץ הפורח אחרי החופשה', cap: 'העציץ הפורח אחרי 10 ימים', lens: { pos: '84% 55%', zoom: 2.0 } },
          text: 'חלק מהפרחים והעלים נחלשו. כל צמח מגיב אחרת לאותם עשרה ימים באותה כיתה.' }
      ] },
    { id: 'remote', label: 'מעקב מרחוק', at: [76, 73], arrow: 'up', area: [66, 48, 31, 42], fx: 'remote',
      layers: [{ src: 'assets/plants-greenhouse/game/plant-monitoring-sensor.webp', x: 80, y: 50, w: 11 }],
      tabsLabel: 'איך יודעים מה קורה מרחוק?',
      tabs: [
        { label: 'חיישן ליד הצמח', badge: 'מדידת תנאים לאורך זמן',
          shot: { src: 'assets/plants-greenhouse/game/plant-monitoring-sensor.webp', alt: 'חיישן למדידת מצב הצמח והאדמה', cap: 'חיישן מדידה' },
          text: 'במקום לנחש רק כשחוזרים, מדידות לאורך הזמן מאפשרות לראות מתי התנאים התחילו להשתנות.' },
        { label: 'בתחנת החלל', badge: 'צילומים ומדידות לכדור הארץ',
          shot: { src: 'assets/plants-greenhouse/game/space-plant-growth-chamber.webp', alt: 'תא גידול צמחים בתחנת החלל', cap: 'תא גידול בתחנת החלל' },
          text: 'בתחנת החלל חיישנים ומצלמות שולחים מידע על הצמחים לכדור הארץ, כך שהחוקרים עוקבים גם מרחוק.' }
      ] }
  ],
  found: (n, all) => `גיליתם ${n} מתוך ${all}`,
  done: 'גיליתם את כל הנקודות!',
  open: 'איזה מידע הייתם רוצים לקבל על הצמחים בזמן החופשה?',
  back: 'חזרה לכתבה',
  more: 'נושאים נוספים בתחום'
};

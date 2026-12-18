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
  start: 'בחרו נקודה בתמונה או ברשימה.',
  points: [
    { id: 'start', label: 'תחילת החופשה', at: [49, 30], arrow: 'down', area: [40, 36, 24, 22],
      shots: [BEFORE],
      text: 'הכיתה יוצאת לעשרה ימים. צוות בית הספר מטפל בצמחים, אבל אף אחד לא מסתכל עליהם כל הזמן.' },
    { id: 'time', label: 'הזמן חולף', at: [22, 16], arrow: 'down', area: [0, 0, 40, 62],
      swap: { before: BEFORE, after: AFTER },
      text: 'עשרה ימים עוברים. האור מהחלון, החום בחדר והאדמה משתנים, גם כשהכיתה ריקה. החליפו בין לפני ואחרי.' },
    { id: 'change', label: 'מה השתנה?', at: [14, 52], arrow: 'up', area: [4, 30, 22, 24],
      shots: [BEFORE, AFTER],
      text: 'בעציץ הגדול העלים שמוטים והאדמה סדוקה. הצמח הקטן כמעט לא השתנה. אולי חסרו מים, אבל גם האור והחום השתנו. מתי זה התחיל? אין לדעת.' },
    { id: 'remote', label: 'מעקב מרחוק', at: [86, 20], arrow: 'down', area: [78, 24, 22, 24],
      shots: [{ src: 'assets/plants-greenhouse/game/space-plant-growth-chamber.webp', alt: 'תא גידול צמחים בתחנת החלל', cap: 'תא גידול בתחנת החלל' }],
      text: 'בתחנת החלל חיישנים ומצלמות שולחים מידע על הצמחים לכדור הארץ. החוקרים רואים מה השתנה, גם כשהם לא ליד השתיל.' }
  ],
  found: (n, all) => `גיליתם ${n} מתוך ${all}`,
  done: 'גיליתם את כל הנקודות!',
  open: 'איזה מידע הייתם רוצים לקבל על הצמחים בזמן החופשה?',
  back: 'חזרה לכתבה',
  more: 'נושאים נוספים בתחום'
};

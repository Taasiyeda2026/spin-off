// המחשה אינטראקטיבית: גינת הגג. מקור התוכן: challenge/plants-roof.html (״גינת הגג״).
const A = n => `assets/plants-roof/game/${n}.webp`;
export default {
  id: 'plants-roof',
  domainName: 'צמחים וחקלאות',
  title: 'אותו גג, אבל כאילו שתי עונות שונות',
  instruction: 'געו בכל סימן בתמונה וגלו מה שונה בין שני צדי הגג.',
  article: 'plants-roof.html',
  domainHub: 'challenge-plants.html',
  image: { src: A('rooftop-garden-overview'), alt: 'גינת גג: ערוגות בצד פתוח לשמש, ופינה מוצלת מתחת לרשת' },
  start: 'בחרו נקודה בתמונה או ברשימה.',
  points: [
    { id: 'sun', label: 'שמש', at: [16, 14], arrow: 'down', area: [0, 18, 56, 42],
      text: 'בצד הפתוח השמש מגיעה ישר לערוגות. מתחת לרשת יש צל. והצל זז במשך היום: מקום מוצל בבוקר יכול להיות מואר בצהריים.' },
    { id: 'wind', label: 'רוח', at: [40, 30], arrow: 'down', area: [0, 36, 56, 64],
      shots: [{ src: A('rooftop-exposed-planter'), alt: 'ערוגה בקצה הפתוח של הגג', cap: 'ערוגה חשופה' }, { src: A('rooftop-sheltered-planter'), alt: 'ערוגה ליד הקיר, מוגנת', cap: 'ערוגה מוגנת' }],
      text: 'בקצה הפתוח הרוח חזקה. ליד הקיר ומתחת לרשת היא חלשה יותר. כמה צעדים, ותנאים אחרים.' },
    { id: 'water', label: 'מים', at: [70, 82], arrow: 'left', area: [0, 55, 66, 45],
      shots: [{ src: A('rooftop-exposed-planter'), alt: 'אדמה סדוקה ויבשה בערוגה החשופה', cap: 'אדמה סדוקה' }, { src: A('rooftop-sheltered-planter'), alt: 'אדמה כהה ולחה בערוגה המוגנת', cap: 'אדמה כהה' }],
      text: 'בערוגה החשופה האדמה סדוקה למעלה. אבל מה יש בעומק? מבחוץ לא רואים. ועלה שמוט יכול לנבוע גם מחום או מרוח, לא רק ממים.' },
    { id: 'space', label: 'מבט מהחלל', at: [58, 10], arrow: 'down', area: [0, 0, 100, 100],
      shots: [{ src: 'assets/shared/game/satellite.webp', alt: 'לוויין צילום במסלול', cap: 'לוויין צילום' }],
      text: 'לוויינים מצלמים את כדור הארץ מגבוה. לפי הצבעים בתמונה חוקרים רואים איפה הצמחייה רעננה ואיפה יבשה יותר, בלי לעמוד ליד כל ערוגה.' }
  ],
  found: (n, all) => `גיליתם ${n} מתוך ${all}`,
  done: 'גיליתם את כל הנקודות!',
  open: 'מה הייתם רוצים לבדוק בגינת הגג לפני שמחליטים כיצד לטפל בצמחים?',
  back: 'חזרה לכתבה',
  more: 'נושאים נוספים בתחום'
};

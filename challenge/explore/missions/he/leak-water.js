// מרחב חקר: מוצאים נזילה. כל הטקסט והנתונים של המשימה, בלי לוגיקה.
// מקור התוכן: challenge/leak-water.html (״מוצאים נזילה״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · ניסוי ראשון · ניסוי שני · מה חשוב? · שדר מהחלל · האתגר נחשף (כ־7 דקות).
import { soilScene, SOIL, tradeScene } from '../../art/leak-water.js';
import { stationScene } from '../../space/art.js';

export default {
  id: 'leak-water',
  domain: 'leak',
  domainName: 'זיהוי תקלות',
  title: 'מוצאים נזילה',
  article: 'leak-water.html',
  domainHub: 'challenge-leak.html',
  stages: [
    // 1. התקבלה משימה
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/leak-water/scene.webp', imageSmall: 'assets/leak-water/scene-640.webp',
      from: 'שדר מגינת בית הספר',
      quote: '״אבל ההשקיה בכלל כבויה!״',
      lines: ['כל בוקר השביל רטוב. אף אחד לא יודע למה.', 'אבי, אב הבית, צריך להבין לפני שהוא מתקן.'],
      mission: 'המשימה שלכם: לחקור מאיפה הרטיבות.',
      cta: 'יוצאים לחקור'
    } }] },

    // 2. ניסוי ראשון: סימן הוא לא תשובה (צל או מים?)
    { steps: [
      { mechanic: 'compare', config: {
        title: 'שתי תמונות של סהר',
        goal: 'סהר בטוח שהכתם גדל. הוא צודק?',
        a: { label: 'אתמול 7:30', image: 'assets/leak-water/compare-a.webp', imageSmall: 'assets/leak-water/compare-a-640.webp', alt: 'השביל אתמול בבוקר' },
        b: { label: 'היום 12:30', image: 'assets/leak-water/compare-b.webp', imageSmall: 'assets/leak-water/compare-b-640.webp', alt: 'השביל היום בצהריים' },
        predictQ: 'מה אתם חושבים? הכתם גדל?',
        predict: ['כן, גדל', 'לא בטוח'],
        swipePrompt: 'גררו את הקו והשוו בין התמונות.',
        probePrompt: 'געו בכל אזור כהה: מים או צל?',
        targets: [
          { id: 'w', x: .68, y: .66, r: .13, kind: 'wet', label: 'רטוב', msg: 'רטוב באמת. זה הכתם.' },
          { id: 's1', x: .47, y: .83, r: .08, kind: 'shadow', label: 'צל', msg: 'יבש! זה רק צל של העץ.' },
          { id: 's2', x: .77, y: .35, r: .07, kind: 'shadow', label: 'צל', msg: 'יבש. גם זה צל.' }
        ],
        reveal: 'הכתם לא גדל! בצהריים הצל נפל לידו, ולכן הוא נראה גדול.',
        rememberKey: 'photos',
        discovery: { id: 'shadow', icon: 'sun', text: 'צל יכול להיראות כמו מים. חשוב לדעת מתי צילמו.' },
        hints: ['השוו רק את הכתם, בלי האזורים הכהים שלידו.', 'געו באזור הכהה המסומן.']
      } }
    ] },

    // 3. ניסוי שני: המקום הכי רטוב הוא לא המקור
    { steps: [
      { mechanic: 'flow', config: {
        title: 'מעבדת הקרקע',
        goal: 'סהר בטוח שהתקלה בדיוק מתחת לכתם.',
        scene: soilScene, model: SOIL, need: 1,
        prompt1: 'סהר: ״כאן התקלה!״ שימו נזילה מתחת לקו הצהוב.',
        prompt2: 'איפה לשים נזילה, כדי שהמים יגיעו בדיוק לכתם?',
        wrongPlace: 'הפתעה! המים זזו בתוך האדמה, והכתם הופיע במקום אחר.',
        match: 'בדיוק הכתם שראינו, אבל מנזילה רחוקה!',
        matchAgain: 'גם מכאן? אותו כתם!',
        nomatch: 'הכתם יצא במקום אחר. נסו גבוה יותר במדרון.',
        conclusion: 'המים זורמים בתוך האדמה במורד.',
        safety: 'במציאות לא חופרים ולא פותחים ברזים.',
        rememberKey: 'slope',
        discovery: { id: 'move', icon: 'arrow', text: 'מים זזים בתוך האדמה. המקום הכי רטוב לא מגלה מאיפה הם באו.' },
        hints: ['המים זורמים במורד, גם מתחת לאדמה.', 'נסו לשים נזילה גבוה, מתחת לערוגה.']
      } }
    ] },

    // 4. מה חשוב? למה אבי צריך לדעת לפני שמחליטים
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה אם אבי יחליט עכשיו?',
      goal: 'למה אבי לא פשוט סוגר את המים?',
      scene: tradeScene, sceneClass: 'trade-leak',
      prompt: 'נסו את שתי ההחלטות.',
      options: [
        { id: 'close', label: 'לסגור את כל המים', result: 'הנזילה נעצרה, אבל הצמחים בלי מים.', effect: 'wilt', icon: 'plant' },
        { id: 'leave', label: 'להשאיר הכול כמו שהוא', result: 'הצמחים בסדר, אבל מים מתבזבזים כל לילה.', effect: 'waste', icon: 'drop' }
      ],
      conclusion: 'שתיהן פוגעות במשהו. אבי צריך לדעת איפה ומתי זה קורה.',
      rememberKey: 'why',
      discovery: { id: 'decide', icon: 'scale', text: 'החלטה מהירה פוגעת: במים או בצמחים.' }
    } }] },

    // 5. שדר מהחלל: רגע השיא
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל יש צינורות שלא רואים.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לתחנת החלל…',
      story: 'תחנת החלל, 400 ק״מ מעלינו. בתוך הקירות יש צינורות אוויר ומים.',
      foundClasses: ['alarm', 'show-q'],
      console: { kind: 'gauges', title: 'מרכז הבקרה על כדור הארץ',
      prompt: 'הבקרה רואה רק מחוגים. איזה מהם מוזר?',
      gauges: [
        { id: 'temp', label: 'חום', icon: 'thermo', start: .5, band: [.35, .65], fmt: '#°', min: 15, max: 30, dec: 1 },
        { id: 'power', label: 'חשמל', icon: 'bolt', start: .55, band: [.4, .7], fmt: '#%', min: 0, max: 100 },
        { id: 'air', label: 'לחץ אוויר', icon: 'gauge', start: .62, band: [.5, .75], fmt: '#', min: 80, max: 110, drift: .032, floor: .2 }
      ],
      normalMsg: 'המחוג זז קצת וחוזר. זה תקין.',
      earlyMsg: 'עוד לא ברור. הסתכלו עוד רגע.',
      foundMsg: 'מצאתם! הלחץ יורד ולא חוזר: דליפה.',
      hints: ['הסתכלו על המחוגים כמה שניות. איזה מהם לא חוזר?', 'הסתכלו על המחוג המסומן.'] },
      where: 'אבל איפה? המחוג לא אומר.',
      trueTag: 'זה קרה באמת',
      trueStory: 'בשנת 2019 צוות הבקרה הבחין שהלחץ בתחנת החלל יורד לאט. הדליפה הייתה כל כך קטנה, שלקח יותר משנה למצוא אותה. ופעם אחת נראה שהיא גדלה, אבל זה היה רק שינוי בחום.',
      source: 'מקור: NASA, עדכוני תחנת החלל הבין־לאומית, 2020',
      promptBridge: 'מה דומה? געו בכל דבר מהגינה.',
      bridgeQ: 'הגינה והחלל: אותה חידה',
      earthHead: 'בגינה', earthHeadIcon: 'plant',
      spaceHead: 'בתחנת החלל',
      pairs: [
        { id: 'sign', earth: 'כתם על השביל', earthIcon: 'drop', space: 'מחוג שיורד', spaceIcon: 'gauge', why: 'סימן שמשהו קורה, לא איפה.' },
        { id: 'trick', earth: 'הצל שהטעה את סהר', earthIcon: 'sun', space: 'החום שהטעה את הצוות', spaceIcon: 'thermo', why: 'הבעיה נראתה גדולה ממה שהיא.' }
      ],
      sparkTitle: 'ומה עם הגינה?',
      spark: 'בחלל מגלים בעיות שלא רואים בעיניים. מה תרצו לברר על הגינה של אבי?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, מעקב לאורך זמן מגלה בעיה שלא רואים.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אבי צריך לדעת מאיפה מגיעים המים, לפני שהוא מתקן. הכתם הוא רק סימן.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לאבי ולגינת בית הספר.' },
        { icon: 'search', label: 'מה מקשה עליו?', text: 'רואים רק כתם, הצל מטעה, והמים זזים.' },
        { icon: 'scale', label: 'מה הוא צריך?', text: 'לדעת מאיפה המים, בלי לחפור ובלי לסגור הכול.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: מה אבי צריך לדעת?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

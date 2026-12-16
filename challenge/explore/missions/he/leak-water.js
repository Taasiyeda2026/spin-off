// מרחב חקר: מוצאים נזילה. כל הטקסט והנתונים של המשימה, בלי לוגיקה.
// מקור התוכן: challenge/leak-water.html (״מוצאים נזילה״) ו״רמז מעולם החלל״ שבה.
// מסלול: תדריך · סריקה · 3 ניסויים · החלטה · שדר מהחלל · האתגר נחשף (כ־12–15 דקות).
import { dayPath, soilScene, SOIL, tradeScene } from '../../art/leak-water.js';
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
      lines: ['כל בוקר השביל רטוב. אף אחד לא יודע למה.', 'אבי, אב הבית, צריך לדעת מה קורה לפני שהוא מתקן.'],
      mission: 'המשימה שלכם: לחקור מאיפה הרטיבות.',
      cta: 'יוצאים לחקור'
    } }] },

    // 2. מחפשים רמזים
    { steps: [{ mechanic: 'hotspots', config: {
      image: 'assets/leak-water/scene.webp', imageSmall: 'assets/leak-water/scene-640.webp', w: 1280, h: 720,
      prompt: 'געו בתמונה ומצאו 4 רמזים.',
      goal: 'חוקרים טובים מתחילים בהסתכלות.',
      required: 4,
      spots: [
        { id: 'spot', x: .66, y: .66, r: .11, icon: 'drop', title: 'השביל רטוב', text: 'דווקא איפה שכולם עוברים.' },
        { id: 'trail', x: .80, y: .35, r: .085, icon: 'arrow', title: 'פס רטוב', text: 'הרטיבות ממשיכה למעלה. איפה היא מתחילה?' },
        { id: 'avi', x: .14, y: .40, r: .1, icon: 'person', title: 'אבי, אב הבית', text: 'הוא מחליט מה לתקן. הוא צריך מידע.' },
        { id: 'beds', x: .48, y: .22, r: .09, icon: 'plant', title: 'ערוגות וצינור', text: 'צינור השקיה עובר כאן, מתחת לאדמה.' }
      ],
      bonus: [
        { id: 'shade', x: .47, y: .86, r: .085, icon: 'sun', title: 'רמז נסתר: כתמים כהים', text: 'גם כאן השביל כהה. זה מים?' },
        { id: 'barrel', x: .905, y: .14, r: .05, icon: 'cloud', title: 'רמז נסתר: חבית גשם', text: 'גם גשם יכול להרטיב.' }
      ],
      missText: 'כאן אין רמז. נסו מקום אחר.',
      hints: ['חפשו מים, אנשים וצמחים.', 'הנה מקום שעוד לא בדקתם.'],
      done: 'מצאתם 4 רמזים! עכשיו בודקים אותם.'
    } }] },

    // 3. נכנסים לפעולה: שלושה ניסויים קצרים, כל אחד עם גילוי אחד
    { steps: [
      { mechanic: 'compare', config: {
        title: 'שתי תמונות של סהר',
        goal: 'סהר בטוח שהכתם גדל. בודקים אם הוא צודק.',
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
        reveal: 'הכתם לא גדל! בצהריים הצל נפל ליד הכתם, ולכן הוא נראה גדול יותר.',
        rememberKey: 'photos',
        discovery: { id: 'shadow', icon: 'sun', text: 'צל יכול להיראות כמו מים. חשוב לדעת מתי צילמו.' },
        hints: ['השוו רק את הכתם עצמו, בלי האזורים הכהים שלידו.', 'געו באזור הכהה המסומן.']
      } },
      { mechanic: 'flow', config: {
        title: 'מעבדת הקרקע',
        goal: 'סהר בטוח שהתקלה בדיוק מתחת לכתם. בודקים.',
        scene: soilScene, model: SOIL, need: 1,
        prompt1: 'סהר אומר: ״כאן התקלה!״ שימו נזילה באדמה מתחת לקו הצהוב.',
        prompt2: 'איפה אפשר לשים נזילה, כך שהמים יגיעו בדיוק לכתם?',
        wrongPlace: 'הפתעה! המים זזו בתוך האדמה, והכתם הופיע במקום אחר.',
        match: 'בדיוק הכתם שראינו, אבל מנזילה רחוקה!',
        matchAgain: 'גם מכאן? אותו כתם!',
        nomatch: 'הכתם יצא במקום אחר. נסו גבוה יותר במדרון.',
        conclusion: 'המים זורמים בתוך האדמה במורד. המקום הכי רטוב לא מגלה איפה הכול התחיל.',
        safety: 'במציאות לא חופרים ולא פותחים ברזים. את זה בודקים אנשי התחזוקה.',
        rememberKey: 'slope',
        discovery: { id: 'move', icon: 'arrow', text: 'מים זזים בתוך האדמה. המקום הכי רטוב לא מגלה מאיפה הם באו.' },
        hints: ['המים זורמים במורד, גם מתחת לאדמה.', 'נסו לשים נזילה גבוה, מתחת לערוגה.']
      } },
      { mechanic: 'mornings', config: {
        title: 'ארבעה בקרים',
        goal: 'אם הכתם לא מופיע בכל בוקר, אולי משהו בלילה גורם לו.',
        dayArt: dayPath,
        odd: 'wed',
        prompt1: 'הפכו את ארבעת הכרטיסים: מה קרה בכל לילה?',
        prompt2: 'ביום רביעי השביל כמעט יבש. מה לא קרה בלילה שלפניו?',
        ask: 'מצאו בכרטיס של רביעי 2 דברים שלא קרו באותו לילה.',
        oneMore: 'יפה! יש עוד דבר אחד שלא קרה ברביעי.',
        lookOdd: 'הסתכלו על הכרטיס של רביעי, הבוקר היבש.',
        days: [
          { id: 'sun', label: 'ראשון', wet: 'mid', facts: { rain: false, irrigation: true, wash: null } },
          { id: 'tue', label: 'שלישי', wet: 'big', facts: { rain: false, irrigation: true, wash: null } },
          { id: 'wed', label: 'רביעי', wet: 'dry', facts: { rain: false, irrigation: false, wash: false } },
          { id: 'thu', label: 'חמישי', wet: 'big', facts: { rain: true, irrigation: true, wash: null } }
        ],
        facts: { rain: { label: 'גשם', icon: 'cloud' }, irrigation: { label: 'השקיה', icon: 'pipe' }, wash: { label: 'שטיפה', icon: 'bucket' } },
        wetLabel: { dry: 'כמעט יבש', mid: 'כתם', big: 'כתם גדול' },
        answers: {
          rain: { found: false, msg: 'גם בראשון ובשלישי לא ירד גשם, והשביל היה רטוב. אז זה לא הגשם.' },
          irrigation: { found: true, msg: 'נכון! ברביעי לא הייתה השקיה. ובכל הבקרים הרטובים כן הייתה.' },
          wash: { found: true, msg: 'נכון! ברביעי לא שטפו. אבל בשאר הימים, לא יודעים אם שטפו.' }
        },
        conclusion: 'שני חשודים: השקיה ושטיפה. זה רמז, לא הוכחה. ועל השטיפה פשוט חסר מידע.',
        rememberKey: 'days',
        discovery: { id: 'days', icon: 'clock', text: 'כדי לדעת מה גורם לכתם, צריך לתעד מה קורה בכל יום.' },
        hints: ['השוו את רביעי לשאר הימים, שורה אחרי שורה.', 'בדקו את השורה המסומנת.']
      } }
    ] },

    // 4. מפענחים: למה צריך לדעת לפני שמחליטים
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה אם אבי יחליט עכשיו?',
      goal: 'למה אבי לא פשוט סוגר את המים?',
      scene: tradeScene,
      prompt: 'נסו את שתי ההחלטות וראו מה קורה.',
      options: [
        { id: 'close', label: 'לסגור את כל המים', result: 'הנזילה נעצרה, אבל הצמחים בלי מים.', effect: 'wilt' },
        { id: 'leave', label: 'להשאיר הכול כמו שהוא', result: 'הצמחים בסדר, אבל מים מתבזבזים כל לילה.', effect: 'waste' }
      ],
      conclusion: 'שתי ההחלטות פוגעות במשהו. לכן אבי צריך לדעת איפה ומתי זה קורה.',
      rememberKey: 'why',
      discovery: { id: 'decide', icon: 'scale', text: 'החלטה מהירה מדי פוגעת: או מים מתבזבזים, או צמחים מתייבשים.' }
    } }] },

    // 5. שדר מהחלל: רגע השיא
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל יש צינורות שאי אפשר לראות. איך שם יודעים שיש בעיה?',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לתחנת החלל…',
      story: 'תחנת חלל, 400 ק״מ מעל כדור הארץ. בתוך הקירות שלה יש צינורות של אוויר ומים.',
      consoleTitle: 'מרכז הבקרה על כדור הארץ',
      promptFind: 'צוות הבקרה רואה רק מחוגים. איזה מחוג מתנהג מוזר?',
      gauges: [
        { id: 'temp', label: 'חום', icon: 'thermo', start: .5, band: [.35, .65], fmt: '#°', min: 15, max: 30, dec: 1 },
        { id: 'power', label: 'חשמל', icon: 'bolt', start: .55, band: [.4, .7], fmt: '#%', min: 0, max: 100 },
        { id: 'air', label: 'לחץ אוויר', icon: 'gauge', start: .62, band: [.5, .75], fmt: '#', min: 80, max: 110, drift: .032, floor: .2 }
      ],
      normalMsg: 'המחוג זז קצת וחוזר. זה תקין.',
      earlyMsg: 'עוד לא ברור. הסתכלו עוד רגע.',
      foundMsg: 'מצאתם! הלחץ יורד ולא חוזר. כנראה יש דליפה.',
      where: 'אבל איפה הדליפה? המחוג אומר שמשהו קורה. הוא לא אומר איפה.',
      trueTag: 'זה קרה באמת',
      trueStory: 'בשנת 2019 צוות הבקרה הבחין שהלחץ בתחנת החלל יורד לאט. הדליפה הייתה כל כך קטנה, שלקח יותר משנה למצוא אותה. ופעם אחת נראה שהיא גדלה, אבל זה היה רק שינוי בחום.',
      source: 'מקור: NASA, עדכוני תחנת החלל הבין־לאומית, 2020',
      promptBridge: 'מה דומה בין הגינה לתחנת החלל? געו בכל דבר מהגינה.',
      bridgeQ: 'הגינה והחלל: אותה חידה',
      gardenHead: 'בגינה',
      spaceHead: 'בתחנת החלל',
      pairs: [
        { id: 'sign', garden: 'כתם על השביל', gardenIcon: 'drop', space: 'מחוג שיורד', spaceIcon: 'gauge', why: 'שניהם סימן שמשהו קורה, לא איפה.' },
        { id: 'trick', garden: 'הצל שהטעה את סהר', gardenIcon: 'sun', space: 'החום שהטעה את הצוות', spaceIcon: 'thermo', why: 'בשניהם הבעיה נראתה גדולה ממה שהיא.' },
        { id: 'who', garden: 'אבי, אב הבית', gardenIcon: 'person', space: 'צוות הבקרה', spaceIcon: 'person', why: 'שניהם צריכים מידע לפני שמחליטים.' }
      ],
      sparkTitle: 'ומה עם הגינה?',
      spark: 'בחלל לומדים לגלות בעיות שאי אפשר לראות בעיניים. מה מזה יכול לעזור לאבי? את זה תגלו בצוות.',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, מעקב אחרי נתונים לאורך זמן מגלה בעיה שאי אפשר לראות.' },
      hints: ['הסתכלו על המחוגים כמה שניות. איזה מהם לא חוזר?', 'הסתכלו על המחוג המסומן.']
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק! זה האתגר.',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אבי צריך לדעת מאיפה ומתי מגיעים המים, לפני שהוא מתקן. הכתם הוא רק סימן.',
      facts: [
        { icon: 'person', label: 'למי זה חשוב:', text: 'לאבי, לוועדת הגינה ולצמחים' },
        { icon: 'scale', label: 'למה:', text: 'מים מתבזבזים, וסגירה מהירה תייבש את הערוגות' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ספרו לחבר במשפט אחד: מה אבי צריך לדעת? ואיזה מידע יעזור לו?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

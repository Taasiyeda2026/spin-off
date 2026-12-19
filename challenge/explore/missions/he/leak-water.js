// מרחב חקר: מוצאים נזילה. כל הטקסט והנתונים של המשימה, בלי לוגיקה.
// מקור התוכן: challenge/leak-water.html (״מוצאים נזילה״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · ניסוי ראשון · ניסוי שני · מה חשוב? · שדר מהחלל · האתגר נחשף (כ־7 דקות).
import { soilScene, SOIL, tradeScene, pathScene } from '../../art/leak-water.js';
import { stationScene } from '../../space/art.js';

export default {
  id: 'leak-water',
  layout: 'ref',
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
      lines: ['כל בוקר השביל רטוב. סהר בטוח שהוא יודע למה.', 'אבי, אב הבית, צריך להבין לפני שהוא מתקן.'],
      mission: 'המשימה שלכם: לחקור מאיפה הרטיבות.',
      cta: 'יוצאים לחקור'
    } }] },

    // 2. ניסוי ראשון: סימן הוא לא תשובה (צל או מים?)
    { steps: [
      { mechanic: 'compare', config: {
        title: 'שתי תמונות של סהר',
        goal: 'סהר בטוח שהכתם גדל. הוא צודק?',
        scene: pathScene,
        a: { label: 'אתמול 7:30', time: 'morning', alt: 'השביל אתמול בבוקר' },
        b: { label: 'היום 12:30', time: 'noon', alt: 'השביל היום בצהריים' },
        predictQ: 'מה דעתכם? הכתם גדל?',
        predict: ['כן, גדל', 'לא בטוח'],
        swipePrompt: 'גררו את הקו והשוו.',
        probePrompt: 'געו בכל אזור כהה: רטוב או יבש?',
        probeLabel: 'בדיקה במגע',
        measurePrompt: 'השוו שוב, רק בתוך הקו הצהוב.',
        judge: { q: 'והכתם הרטוב עצמו?', options: [
          { label: 'גדל', why: 'הסתכלו רק בתוך הקו הצהוב.' },
          { label: 'נשאר באותו גודל', ok: true, why: 'בדיוק: הקו הצהוב זהה בשתי התמונות.' }
        ] },
        targets: [
          { id: 'w', x: .59, y: .675, r: .11, kind: 'wet', label: 'רטוב', msg: 'רטוב באמת. זה הכתם.' },
          { id: 's1', x: .47, y: .82, r: .08, kind: 'shadow', label: 'צל', msg: 'יבש! זה רק צל של העץ.' },
          { id: 's2', x: .43, y: .46, r: .07, kind: 'shadow', label: 'צל', msg: 'יבש. גם זה צל.' }
        ],
        reveal: 'בצהריים הצל נפל ליד הכתם, ולכן הוא נראה גדול.',
        rememberKey: 'photos',
        discovery: { id: 'shadow', icon: 'sun', text: 'צל יכול להיראות כמו מים. חשוב לדעת מתי צילמו.' },
        hints: ['איך אפשר לדעת אם אזור כהה רטוב, או רק מוצל?', 'געו באזור הכהה המסומן.', 'האזור הכהה ליד הכתם: הוא רטוב או יבש?', 'גררו לשני הצדדים, והסתכלו רק בתוך הקו הצהוב.', 'מה הראתה הבדיקה במגע ליד הכתם?']
      } }
    ] },

    // 3. ניסוי שני: המקום הכי רטוב הוא לא המקור
    { steps: [
      { mechanic: 'flow', config: {
        title: 'מעבדת הקרקע',
        goal: 'סהר בטוח שהתקלה בדיוק מתחת לכתם.',
        scene: soilScene, model: SOIL, need: 2, apart: 150,
        prompt1: 'סהר: ״הנזילה כאן!״ שימו נזילה מתחת לקו הצהוב.',
        saharMatch: 'הכתם הופיע בדיוק כאן. אבל אולי מים מגיעים לכאן גם ממקום אחר?',
        wrongPlace: 'הפתעה! המים זזו בתוך האדמה, והכתם הופיע במקום אחר.',
        prompt2: 'שימו נזילה רחוק מהכתם.',
        statusFind: (n, need) => `מקומות אחרים: ${n} מתוך ${need}`,
        tooClose: 'קרוב מדי. נסו רחוק יותר.',
        places: [{ to: 400, label: 'מתחת לערוגה' }, { to: 790, label: 'במדרון' }, { to: 970, label: 'מתחת לכתם' }, { to: 1000, label: 'אחרי הכתם' }],
        match: 'אותו כתם בדיוק, מנזילה רחוקה!',
        more: ' נסו עוד מקום, רחוק מהשניים.',
        matchAgain: 'גם מכאן? שוב אותו כתם!',
        nomatch: 'הכתם יצא במקום אחר.',
        conclusion: 'שלוש נזילות, ואותו כתם. המים זורמים במורד על השכבה הקשה, ונאספים למטה.',
        safety: 'במציאות לא חופרים ולא פותחים ברזים.',
        rememberKey: 'slope',
        discovery: { id: 'move', icon: 'arrow', text: 'מים זזים בתוך האדמה. המקום הכי רטוב לא מגלה מאיפה הם באו.' },
        hintRef: false,
        hints: ['מה קורה למים כשהם מגיעים לשכבה הקשה, והיא בשיפוע?', 'בחרו מקום רחוק מהכתם, למשל מתחת לערוגה או במדרון.']
      } }
    ] },

    // 4. מה חשוב? למה אבי צריך לדעת לפני שמחליטים
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה אם אבי יחליט עכשיו?',
      goal: 'למה אבי לא פשוט סוגר את המים?',
      scene: tradeScene, sceneClass: 'trade-leak',
      prompt: 'נסו את שתי ההחלטות.',
      think: 'מה יקרה לצמחים, ומה יקרה למים, בכל החלטה?',
      options: [
        { id: 'close', label: 'לסגור את כל המים', result: 'הנזילה נעצרה, אבל הצמחים בלי מים.', effect: 'wilt', icon: 'plant' },
        { id: 'leave', label: 'להשאיר הכול כמו שהוא', result: 'הצמחים בסדר, אבל מים מתבזבזים כל לילה.', effect: 'waste', icon: 'drop' }
      ],
      need: { q: 'מה חסר לאבי כדי להחליט נכון?', think: 'בשתי ההחלטות משהו נפגע. מה היה עוזר לאבי לא לפגוע?', hint: 'בחרו את מה שעוזר גם לצמחים וגם למים.', options: [
        { label: 'לסגור את המים לתמיד', why: 'הנזילה תיעצר, אבל הצמחים יתייבשו.' },
        { label: 'לחכות שהכתם ייעלם לבד', why: 'בינתיים מים מתבזבזים כל לילה, והכתם חוזר.' },
        { label: 'לדעת איפה ומתי המים בורחים', ok: true, why: 'כך מתקנים רק את המקום הנכון, בלי לפגוע בצמחים.' }
      ] },
      conclusion: 'קודם צריך לדעת.',
      rememberKey: 'why',
      discovery: { id: 'decide', icon: 'scale', text: 'לפני שמחליטים, צריך לדעת איפה ומתי המים בורחים.' }
    } }] },

    // 5. שדר מהחלל: רגע השיא
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל יש דליפה שלא רואים.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לתחנת החלל…',
      story: 'תחנת החלל: בפנים יש אוויר לנשימה, ובחוץ אין.',
      foundClasses: ['alarm', 'show-q'],
      console: { kind: 'gauges', title: 'הבקרה · מוצג מהר מאוד',
      prompt: 'איזה מחוג מוזר?',
      gauges: [
        { id: 'temp', label: 'חום', icon: 'thermo', start: .5, band: [.35, .65], fmt: '#°', min: 15, max: 30, dec: 1 },
        { id: 'power', label: 'חשמל', icon: 'bolt', start: .55, band: [.4, .7], fmt: '#%', min: 0, max: 100 },
        { id: 'air', label: 'לחץ אוויר', icon: 'gauge', start: .62, band: [.5, .75], fmt: '#', min: 80, max: 110, drift: .032, floor: .2 }
      ],
      normalMsg: 'המחוג זז קצת וחוזר. זה תקין.',
      earlyMsg: 'עוד לא ברור. הסתכלו עוד רגע.',
      foundMsg: 'מצאתם! הלחץ יורד ולא חוזר: דליפה.',
      hints: ['מחוג תקין זז קצת וחוזר. איזה מחוג לא חוזר?', 'הסתכלו על המחוג המסומן.'] },
      where: 'אבל איפה? המחוג לא אומר.',
      trueTag: 'זה קרה באמת',
      trueStory: 'ב־2019 זיהו דליפת אוויר בתחנה. באוקטובר 2020 מצאו סדק במעבר של מודול השירות. פעם נדמה שהדליפה גדלה, אך שינוי זמני בטמפרטורה גרם לה להיראות גדולה יותר, בלי לשנות את קצב הדליפה.',
      source: 'מקור: NASA, דיווחי תחנת החלל (2020) ודוח הפיקוח של NASA (2022)',
      promptBridge: 'חברו כל דבר מהגינה לתאום שלו בתחנה.',
      bridgeQ: 'הגינה והחלל: אותה חידה',
      earthHead: 'בגינה', earthHeadIcon: 'plant',
      spaceHead: 'בתחנת החלל',
      pairs: [
        { id: 'sign', earth: 'כתם על השביל', earthIcon: 'drop', space: 'מחוג שיורד', spaceIcon: 'gauge', why: 'סימן שמשהו קורה, לא איפה.' },
        { id: 'trick', earth: 'הצל שהטעה את סהר', earthIcon: 'sun', space: 'החום שהטעה את הצוות', spaceIcon: 'thermo', why: 'הבעיה נראתה גדולה ממה שהיא.' }
      ],
      decoys: [{ space: 'סדק שרואים מיד בעין', spaceIcon: 'search', why: 'סדק שרואים כבר אומר איפה. הכתם והמחוג לא.' }],
      sparkTitle: 'ומה עם הגינה?',
      spark: 'מה עוד תרצו לברר על הגינה של אבי?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, מעקב לאורך זמן מגלה בעיה שלא רואים.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אבי צריך לדעת מאיפה המים, לפני שהוא מתקן.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לאבי ולגינת בית הספר.' },
        { icon: 'search', label: 'מה מקשה עליו?', text: 'רואים רק כתם, הצל מטעה, והמים זזים.' },
        { icon: 'scale', label: 'מה הוא צריך?', text: 'לדעת מאיפה המים, בלי לחפור.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ההשקיה כבויה, והשביל רטוב. מה תבררו קודם?',
      ask: ['האם הכתם מופיע בלי השקיה?', 'מתי הכתם הכי רטוב?', 'מאיפה עוד מגיעים מים?'],
      hint: 'הסבירו לחבר: מה אבי צריך לדעת?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

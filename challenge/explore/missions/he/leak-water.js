// מרחב חקר: מוצאים נזילה. כל הטקסט והנתונים של המשימה — בלי לוגיקה.
// מקור התוכן: challenge/leak-water.html (״מוצאים נזילה״) ו״רמז מעולם החלל״ שבה.
import { pathScene, soilScene, SOIL, dayPath, tradeScene } from '../../art/leak-water.js';

export default {
  id: 'leak-water',
  domain: 'leak',
  domainName: 'זיהוי תקלות',
  title: 'מוצאים נזילה',
  article: 'leak-water.html',
  domainHub: 'challenge-leak.html',
  stages: [
    // 1 — התקבלה משימה
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/leak-water/scene.webp', imageSmall: 'assets/leak-water/scene-640.webp',
      from: 'שדר מגינת בית הספר',
      quote: '״אבל ההשקיה בכלל כבויה!״',
      lines: ['כתם רטוב חוזר לשביל בכל בוקר.', 'אבי, אב הבית, צריך לדעת מה באמת קורה — לפני שהוא מתקן משהו.'],
      mission: 'המשימה שלכם: לחקור מאיפה הרטיבות.',
      cta: 'יוצאים לחקור'
    } }] },

    // 2 — מחפשים רמזים
    { steps: [{ mechanic: 'hotspots', config: {
      image: 'assets/leak-water/scene.webp', imageSmall: 'assets/leak-water/scene-640.webp', w: 1280, h: 720,
      prompt: 'סרקו את התמונה. געו במקומות חשודים ומצאו 5 רמזים.',
      required: 5,
      spots: [
        { id: 'spot', x: .66, y: .66, r: .11, icon: 'drop', title: 'השביל רטוב', text: 'דווקא במקום שבו כולם עוברים להפסקה.' },
        { id: 'trail', x: .80, y: .35, r: .085, icon: 'arrow', title: 'פס רטוב ארוך', text: 'הרטיבות נמשכת במעלה השביל. איפה היא מתחילה?' },
        { id: 'avi', x: .14, y: .40, r: .1, icon: 'person', title: 'אבי, אב הבית', text: 'הוא מחליט מה לבדוק ומה לתקן. הוא צריך מידע, לא ניחוש.' },
        { id: 'beds', x: .48, y: .22, r: .09, icon: 'plant', title: 'ערוגות וצינור השקיה', text: 'צינור השקיה עובר כאן. ההשקיה מתוכננת לשעות אחרות.' },
        { id: 'shade', x: .47, y: .86, r: .085, icon: 'sun', title: 'כתמים כהים נוספים', text: 'גם כאן השביל כהה. האם כל כתם כהה הוא מים?' }
      ],
      bonus: [
        { id: 'barrel', x: .905, y: .14, r: .05, icon: 'cloud', title: 'רמז נסתר: חבית מי גשם', text: 'אם ירד גשם בלילה, גם הוא יכול להרטיב.' }
      ],
      missText: 'כאן לא נמצא רמז. המשיכו לסרוק.',
      hints: ['חפשו מים, אנשים, צמחים וגם צללים.', 'הנה מקום שעדיין לא בדקתם.'],
      done: 'יש לכם 5 רמזים. בואו נבדוק אותם בשטח.'
    } }] },

    // 3 — נכנסים לפעולה (עיקר הזמן)
    { steps: [
      { mechanic: 'compare', config: {
        title: 'שתי תמונות של סהר',
        scene: pathScene,
        a: { label: 'אתמול · 7:30', time: 'morning' },
        b: { label: 'היום · 12:30', time: 'noon' },
        predictQ: 'סהר בטוח שהכתם גדל. מה אתם חושבים?',
        predict: ['הכתם גדל', 'לא בטוח'],
        swipePrompt: 'הזיזו את המחוון והשוו בין התמונות.',
        probePrompt: 'בדקו כל אזור כהה בתמונה של היום: מים או צל?',
        targets: [
          { id: 'w', x: .50, y: .62, r: .13, kind: 'wet', label: 'רטוב', msg: 'רטוב באמת. זה הכתם.' },
          { id: 's1', x: .33, y: .74, r: .1, kind: 'shadow', label: 'צל', msg: 'יבש! זה רק צל של העץ.' },
          { id: 's2', x: .77, y: .48, r: .1, kind: 'shadow', label: 'צל', msg: 'יבש. גם זה צל.' }
        ],
        reveal: 'הכתם לא גדל. הצל זז — כי צילמו בשעה אחרת.',
        rememberKey: 'photos',
        hints: ['השוו את גודל הכתם עצמו, בלי האזורים האפורים.', 'געו באזור הכהה הזה עם הבודק.']
      } },
      { mechanic: 'flow', config: {
        title: 'מעבדת הקרקע',
        scene: soilScene, model: SOIL,
        prompt1: 'סהר מצביע: ״כאן התקלה!״ געו מתחת למרכז הכתם כדי לשים שם נזילה.',
        prompt2: 'עכשיו מצאו שני מקומות שונים לנזילה, שנותנים בדיוק את הכתם שראינו.',
        prompt3: 'יש עוד דרכים להרטיב את השביל? נסו לפחות שתיים.',
        wrongPlace: 'הכתם הופיע במקום אחר! המים זזו בתוך האדמה.',
        match: 'בדיוק הכתם שראינו!',
        matchAgain: 'גם מכאן? אותו כתם — ממקום אחר לגמרי!',
        nomatch: 'הכתם לא במקום שראינו. נסו מקום אחר.',
        twoFound: 'שני מקומות שונים — אותו כתם. המקום הכי רטוב לא מגלה איפה הכול התחיל.',
        surface: [
          { id: 'rain', label: 'גשם בלילה', icon: 'cloud', msg: 'גשם מרטיב הכול — וגם כאן נוצר כתם.' },
          { id: 'wash', label: 'שטיפת שביל', icon: 'bucket', msg: 'שטיפה מרטיבה את השביל ישירות — אותו כתם!' },
          { id: 'tap', label: 'הברזייה', icon: 'tap', msg: 'מים מהברזייה זורמים במורד — ומגיעים לשביל.' }
        ],
        conclusion: 'כתם אחד — כמה הסברים אפשריים. אלה הסברים, לא ממצאים.',
        safety: 'במציאות: לא פותחים ברזים ולא חופרים. את זה בודקים אנשי התחזוקה.',
        rememberKey: 'slope',
        hints: ['המים זורמים במורד, גם בתוך האדמה.', 'נסו לשים נזילה גבוה יותר, מתחת לערוגה.']
      } },
      { mechanic: 'suspects', config: {
        title: 'לוח החשודים',
        dayArt: dayPath,
        prompt1: 'פתחו את היומן של כל בוקר: גשם, שטיפה, השקיה.',
        prompt2: 'בחרו חשוד ובדקו אותו מול ארבעת הבקרים.',
        days: [
          { id: 'sun', label: 'ראשון', wet: 'mid', facts: { rain: false, wash: null, irrigation: true } },
          { id: 'tue', label: 'שלישי', wet: 'big', facts: { rain: false, wash: null, irrigation: true } },
          { id: 'wed', label: 'רביעי', wet: 'dry', facts: { rain: false, wash: false, irrigation: false } },
          { id: 'thu', label: 'חמישי', wet: 'big', facts: { rain: true, wash: null, irrigation: true } }
        ],
        facts: { rain: 'גשם בלילה', wash: 'שטיפה', irrigation: 'השקיה מתוכננת' },
        wetLabel: { dry: 'כמעט יבש', mid: 'כתם', big: 'כתם גדול' },
        verdicts: [
          { id: 'fits', label: 'מתאים לכל הבקרים' },
          { id: 'no', label: 'לא מסביר את כל הבקרים' },
          { id: 'unknown', label: 'חסר מידע כדי לדעת' }
        ],
        suspects: [
          { id: 'rain', key: 'rain', label: 'גשם', icon: 'cloud', verdict: 'no',
            ok: 'נכון. ביום ראשון ושלישי לא ירד גשם — והשביל היה רטוב.',
            bad: 'הסתכלו על ראשון ושלישי: היה גשם?', focus: ['sun', 'tue'] },
          { id: 'wash', key: 'wash', label: 'שטיפה', icon: 'bucket', verdict: 'unknown',
            ok: 'נכון. ברוב הבקרים לא ידוע אם שטפו. צריך לברר!',
            bad: 'כמה סימני שאלה יש בשורה של השטיפה?', focus: ['sun', 'tue', 'thu'] },
          { id: 'pipe', key: 'irrigation', label: 'נזילה בצינור ההשקיה', icon: 'pipe', verdict: 'fits',
            ok: 'נכון. בכל בוקר רטוב הייתה השקיה, וביום היבש לא. אבל זה רמז — לא הוכחה.',
            bad: 'השוו: בבקרים הרטובים הייתה השקיה? וביום היבש?', focus: ['wed'] }
        ],
        conclusion: 'שני חשודים עדיין אפשריים. חסר מידע: האם שטפו? ומה קורה בצינור לאורך זמן?',
        rememberKey: 'suspects',
        hints: ['חשוד ״מתאים״ אם הוא היה בכל בוקר רטוב — ולא ביום היבש.', 'הסתכלו על השורה המודגשת.']
      } }
    ] },

    // 4 — מפענחים את האתגר
    { steps: [
      { mechanic: 'sort', config: {
        title: 'לוח החוקר',
        prompt: 'מיינו: מה ראינו באמת, ומה רק משערים?',
        bins: [{ id: 'seen', label: 'ראינו', sub: 'עובדה' }, { id: 'guess', label: 'משערים', sub: 'צריך לבדוק' }],
        items: [
          { text: 'השביל רטוב בבוקר', bin: 'seen', why: 'ראינו את זה בעיניים.' },
          { text: 'צינור שבור מתחת לשביל', bin: 'guess', why: 'אף אחד לא ראה את הצינור. זו השערה.' },
          { text: 'ביום שלישי הכתם הגיע עד הערוגה', bin: 'seen', why: 'ראו את זה באותו בוקר.' },
          { text: 'עובדת הניקיון שטפה את השביל', bin: 'guess', why: 'ראו אותה עוברת — לא שוטפת.' },
          { text: 'הקרקע משופעת לכיוון השביל', bin: 'seen', why: 'אבי הראה את השיפוע.' },
          { text: 'המים מגיעים מהערוגה הגבוהה', bin: 'guess', why: 'אפשרי — אבל עוד לא נבדק.' }
        ],
        done: 'עכשיו ברור מה ידוע ומה עדיין השערה.',
        hints: ['שאלו: מישהו ראה את זה בעיניים?', 'הכרטיס הזה — מישהו באמת ראה?']
      } },
      { mechanic: 'tradeoff', config: {
        title: 'למה זה חשוב?',
        scene: tradeScene,
        prompt: 'מה יקרה אם אבי יחליט עכשיו, בלי לדעת? נסו את שתי האפשרויות.',
        options: [
          { id: 'close', label: 'לסגור את כל ההשקיה', result: 'הנזילה נעצרה — אבל כל הערוגות נשארו בלי מים.', effect: 'wilt' },
          { id: 'leave', label: 'להשאיר הכול כמו שהוא', result: 'הצמחים בסדר — אבל מים מתבזבזים כל לילה.', effect: 'waste' }
        ],
        conclusion: 'שתי ההחלטות פוגעות במשהו. לכן אבי צריך לדעת איפה ומתי זה קורה.',
        rememberKey: 'why'
      } }
    ] },

    // 5 — שדר מהחלל
    { steps: [
      { mechanic: 'telemetry', config: {
        title: 'מרכז הבקרה של החללית',
        intro: 'חללית שולחת לכדור הארץ נתונים על המערכות שלה — כל הזמן.',
        prompt: 'מצאו בגרפים שינוי שלא היה בתוכנית.',
        planToggle: 'הצגת התוכנית',
        channels: [
          { id: 'temp', label: 'טמפרטורה במיכל', unit: '°C', planned: 'חימום מתוכנן', kind: 'planned' },
          { id: 'press', label: 'לחץ בצנרת הנוזלים', unit: 'יח׳', kind: 'anomaly' }
        ],
        plannedMsg: 'זה שינוי מתוכנן — הוא מופיע בתוכנית. בדיוק כמו שעות ההשקיה.',
        anomalyMsg: 'מצאתם! הלחץ יורד לאט, ולא לפי התוכנית.',
        noneMsg: 'כאן הכול לפי התוכנית. חפשו שינוי אחר.',
        after: 'ירידת לחץ יכולה להיות סימן לדליפה. אבל זה סימן — לא תשובה. הצוות אוסף עוד נתונים לאורך זמן לפני שמחליט.',
        source: 'מקור: NASA Science — Basics of Space Flight, Chapter 11: Onboard Systems',
        hints: ['הדליקו את ״הצגת התוכנית״ וחפשו קו שיוצא מהאזור המסומן.', 'הסתכלו על הגרף התחתון.']
      } },
      { mechanic: 'match', config: {
        title: 'מה דומה?',
        prompt: 'חברו כל דבר מהגינה לדבר הדומה לו בחללית.',
        left: [
          { id: 'sign', text: 'כתם רטוב על השביל' },
          { id: 'plan', text: 'לוח שעות ההשקיה' },
          { id: 'who', text: 'אבי, אב הבית' }
        ],
        right: [
          { id: 'plan', text: 'תוכנית הטיסה' },
          { id: 'who', text: 'צוות מרכז הבקרה' },
          { id: 'sign', text: 'ירידת לחץ בגרף' }
        ],
        why: { sign: 'שניהם סימן שמשהו קורה — לא הסבר.', plan: 'שניהם אומרים מה צפוי לקרות.', who: 'שניהם מחליטים — אחרי שיש מספיק מידע.' },
        bad: 'לא זה. מה התפקיד של כל אחד?',
        done: 'בגינה ובחלל: סדרת נתונים לאורך זמן עוזרת להבין שינוי.',
        rememberKey: 'space'
      } }
    ] },

    // 6 — האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      lead: 'זה מה שגיליתם במשימה:',
      done: 'המשימה הושלמה. כל הכבוד, חוקרים!',
      cards: [
        { icon: 'person', label: 'למי זה חשוב', text: 'לאבי, לוועדת הגינה ולצמחים.' },
        { icon: 'drop', label: 'מה הבעיה', text: 'הכתם הוא סימן — אבל הוא לא מגלה מאיפה המים מגיעים.' },
        { icon: 'clock', label: 'מתי ואיפה', text: 'בבקרים, על השביל שליד הערוגות.' },
        { icon: 'arrow', label: 'מה משפיע', text: 'שיפוע הקרקע, גשם, שטיפה, השקיה — ושעת הצילום.' },
        { icon: 'scale', label: 'למה זה חשוב', text: 'מים מתבזבזים, אבל סגירה מוקדמת תייבש את הערוגות.' },
        { icon: 'satellite', label: 'הקשר לחלל', text: 'גם בחללית: נתונים לאורך זמן עוזרים לזהות שינוי חריג.' }
      ],
      open: 'שאלה פתוחה לצוות: איזה מידע יעזור לאבי לדעת מה ידוע — ומה עדיין השערה?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

// מרחב חקר: שתייה בטיול. כל הטקסט והנתונים של המשימה, בלי לוגיקה.
// מקור התוכן: challenge/cool-drink.html (״שתייה בטיול״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · ניסוי ראשון (מרגישים או מודדים?) · ניסוי שני (מה באמת שונה?) · מה חשוב? · שדר מהחלל · האתגר נחשף (כ־7 דקות).
import { initTheme, restScene, TOUCH, trailScene, bottleMini, packScene, orbitScene, ORBIT } from '../../art/cool-drink.js';
import { stationScene } from '../../space/art.js';

initTheme();

const HOT = { level: .95, text: 'יותר מ־100°' }, COLD = { level: .04, text: 'פחות ממינוס 100°' }, MID = { level: .55, text: 'מתקרר…' }, STILL = { level: .85, text: 'עדיין חם' };

export default {
  id: 'cool-drink',
  layout: 'ref',
  domain: 'cool',
  domainName: 'חימום וקירור',
  title: 'שתייה בטיול',
  article: 'cool-drink.html',
  domainHub: 'challenge-cool.html',
  stages: [
    // 1. המשימה
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/cool-drink/scene.webp', imageSmall: 'assets/cool-drink/scene-640.webp',
      from: 'שדר מהשביל',
      quote: '״רק אחד מהבקבוקים התחמם!״',
      lines: ['שני בקבוקים של אדם, אותם מים, אותו תרמיל.', 'למה רק אחד התחמם?'],
      mission: 'המשימה: לגלות מה באמת שונה.',
      cta: 'יוצאים לשביל'
    } }] },

    // 2. ניסוי ראשון: מרגישים או מודדים?
    { steps: [{ mechanic: 'touch', config: {
      title: 'עצירה ראשונה',
      goal: 'אפשר לסמוך על היד?',
      scene: restScene, areas: TOUCH,
      labels: { a: 'בקבוק א׳, מכיס הצד', b: 'בקבוק ב׳, מהתא הפנימי', rock: 'הסלע החשוף בשמש' },
      prompt1: 'געו בשני הבקבוקים.',
      feel1: {
        a: { word: 'חמים יותר', kind: 'warm', msg: 'א׳ מרגיש חמים יותר.' },
        b: { word: 'קריר יותר', kind: 'cool', msg: 'ב׳ מרגיש קריר יותר.' }
      },
      prompt2: 'געו בסלע החם.',
      handMsg: 'היד של אדם התחממה.',
      prompt3: 'געו שוב בבקבוק א׳.',
      feel2: {
        a: { word: 'קריר?!', kind: 'cool' },
        b: { word: 'קר?!', kind: 'cold' }
      },
      surprise: 'הפתעה! עכשיו שניהם קרירים. היד השתנתה, לא הבקבוקים.',
      prompt4: 'בודקים במדחום.',
      measureLabel: 'מודדים במדחום',
      temps: { a: 28, b: 20 },
      conclusion: 'המדחום מראה 28° ו־20°, גם כשהיד מתבלבלת.',
      rememberKey: 'touch',
      discovery: { id: 'touch', icon: 'hand', text: 'היד מטעה. מדידה מראה כמה באמת.' },
      hints: ['געו בכל בקבוק.', 'געו בסלע שבשמש.', 'לחצו על המדחום.'],
      think: ['איך כל בקבוק מרגיש ביד?', 'מה יקרה ליד של אדם אחרי שתיגע בסלע החם?', 'היד אמרה פעם כך ופעם אחרת. במה אפשר לבדוק בלי יד?']
    } }] },

    // 3. ניסוי שני: מה באמת שונה? השוואה הוגנת
    { steps: [{ mechanic: 'fairtest', config: {
      title: 'שעה של הליכה',
      goal: 'למה בקבוק א׳ התחמם יותר?',
      trail: trailScene, mini: bottleMini,
      names: { a: 'בקבוק א׳', b: 'בקבוק ב׳' },
      t0: 18,
      start: { a: { place: 'side', color: 'dark', water: 'half' }, b: { place: 'inside', color: 'light', water: 'full' } },
      factors: [
        { id: 'place', label: 'מיקום', icon: 'sun', values: [{ id: 'side', label: 'כיס הצד' }, { id: 'inside', label: 'תא פנימי' }] },
        { id: 'color', label: 'צבע', icon: 'drop', values: [{ id: 'dark', label: 'כהה' }, { id: 'light', label: 'בהיר' }] },
        { id: 'water', label: 'כמות מים', icon: 'thermo', values: [{ id: 'half', label: 'חצי' }, { id: 'full', label: 'מלא' }] }
      ],
      // a simple model of one hour on the trail: the side pocket meets the sun, a dark bottle takes more
      // heat in the sun, and less water warms up faster
      model: s => 18 + (s.place === 'side' ? 6 : 2) + (s.color === 'dark' ? (s.place === 'side' ? 2 : .5) : 0) + (s.water === 'half' ? 2 : 0),
      predict: {
        q: 'בחרו השערה: מה מחמם הכי הרבה?',
        options: [{ v: 'place', label: 'המקום', ok: true }, { v: 'color', label: 'הצבע' }, { v: 'water', label: 'כמות המים' }],
        match: 'ניחשתם נכון!',
        miss: 'ניחשתם אחרת. בשביל זה בודקים!'
      },
      walkLabel: 'הולכים שעה',
      paths: [
        { name: 'walk again with nothing changed', demo: [{ tap: '.ft-walk' }, { wait: 2600 }, { tap: '.ft-walk' }, { toast: /עדיין 3 דברים/ }] },
        { name: 'walk with two things still different', demo: [{ tap: '.ft-walk' }, { wait: 2600 }, { tap: '.ft-chip' }, { tap: '.ft-walk' }, { toast: /עדיין 2 דברים/ }] }
      ],
      prompt1: 'לחצו על ״הולכים שעה״ להשוואה ראשונה.',
      firstMsg: 'א׳ התחמם יותר. אבל שלושה דברים שונים!',
      prompt2: 'לחצו על תכונות בקבוק א׳ והשאירו רק הבדל אחד.',
      promptReady: 'רק דבר אחד שונה. לחצו על ״הולכים שעה״.',
      promptUntested: 'את זה כבר בדקתם. השאירו הבדל אחר.',
      diffText: n => n === 1 ? 'עכשיו רק דבר אחד שונה. אפשר לבדוק!' : n === 0 ? 'הבקבוקים זהים. השאירו הבדל אחד.' : `${n} הבדלים. לבדיקה חוזרת דרוש רק הבדל אחד.`,
      tooMany: n => `עדיין ${n} דברים שונים. לא נדע מה גרם להבדל.`,
      none: 'הכול זהה. השאירו דבר אחד שונה.',
      results: {
        place: 'רק המקום שונה: בכיס הצד חם הרבה יותר.',
        color: 'רק הצבע שונה: כמעט אין הבדל. בתוך התרמיל אין שמש.',
        water: 'רק כמות המים שונה: חצי בקבוק התחמם קצת יותר.'
      },
      promptMore: left => `נותר לבדוק: ${left.join(', ')}. שנו את א׳.`,
      tableTitle: 'כמה כל דבר הוסיף:',
      conclusion: 'המקום משנה הכי הרבה. גילינו כי שינינו דבר אחד בכל פעם.',
      rememberKey: 'fair',
      discovery: { id: 'fair', icon: 'scale', text: 'משנים רק דבר אחד בכל פעם.' },
      hints: [
        ['לחצו על ״הולכים שעה״.', 'מה יקרה לשני הבקבוקים בשעה של הליכה?'],
        ['געו בתכונה מסומנת של בקבוק א׳, כדי לשנות אותה.', 'כמה דברים שונים עכשיו בין הבקבוקים? כמה צריכים להיות שונים?'],
        ['עכשיו לכו שוב.', 'רק דבר אחד שונה. מה עוד חסר כדי לבדוק?'],
        ['שנו את בקבוק א׳, כך שדבר אחר יהיה שונה.', 'את זה כבר בדקתם. מה עוד לא בדקתם?']
      ]
    } }] },

    // 4. מה חשוב? איפה לשים את הבקבוק
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'איפה לשים את הבקבוק?',
      goal: 'מה אדם באמת צריך?',
      scene: packScene, sceneClass: 'trade-pack',
      prompt: 'נסו את שתיהן.',
      think: 'מה קורה למים, ומה קורה לאדם, בכל אפשרות?',
      options: [
        { id: 'deep', label: 'עמוק בתוך התרמיל', result: 'קריר. אבל צריך לעצור ולחפש.', effect: 'deep', icon: 'clock' },
        { id: 'side', label: 'בכיס הצד', result: 'קל לשתות. אבל המים מתחממים.', effect: 'side', icon: 'sun' }
      ],
      need: { q: 'מה אדם רוצה?', think: 'בכל מקום משהו חסר. מה חסר בכל אחד?', hint: 'בחרו את מה שעוזר בשני המקרים.', options: [
        { label: 'תמיד עמוק בתרמיל', why: 'בכל פעם צריך לעצור ולחפש.' },
        { label: 'בקבוק גדול בכיס הצד', why: 'עדיין בשמש, והתרמיל כבד.' },
        { label: 'מים נעימים וזמינים', ok: true, why: 'שותים בלי לעצור, והמים לא חמים.' }
      ] },
      conclusion: 'אדם צריך מים זמינים ונעימים, בלי תרמיל כבד.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'מים זמינים ונעימים, ותרמיל קל.' }
    } }] },

    // 5. שדר מהחלל
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל יש שמש וצל.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לתחנת החלל…',
      story: 'תחנת החלל, 400 ק״מ מעלינו. אין שם אוויר.',
      console: { kind: 'orbit', title: 'מפת המסלול',
        scene: orbitScene, cx: ORBIT.cx, cy: ORBIT.cy, rx: ORBIT.rx, ry: ORBIT.ry,
        boxTitle: 'קופסה על התחנה',
        faces: { sun: 'הצד שפונה לשמש', shade: 'הצד השני' },
        stops: [
          { angle: 0, label: 'עכשיו: בשמש', dark: false, sun: HOT, shade: COLD },
          { angle: -125, label: 'עכשיו: השמש שוקעת', dark: false, sun: STILL, shade: COLD },
          { angle: 180, label: 'עכשיו: בצל של כדור הארץ', dark: true, sun: MID, shade: COLD }
        ],
        prompt: 'געו בשני הצדדים של הקופסה.',
        faceMsg: { sun: 'הצד שפונה לשמש: חם מאוד!', shade: 'הצד השני: קר מאוד!' },
        sameTimeMsg: 'אותו רגע, שני צדדים שונים!',
        prompt2: 'המשיכו בהקפה.',
        goLabel: 'ממשיכים בהקפה',
        foundMsg: 'לילה! בצל גם הצד החם מתקרר.',
        hints: ['געו בכל צד של הקופסה.', 'לחצו על ״ממשיכים בהקפה״, עד שהתחנה מגיעה לצל.'] },
      where: 'כל צד, ובכל רגע, מקבל חום אחר.',
      trueTag: 'זה קורה באמת',
      trueStory: 'התחנה מקיפה את כדור הארץ בערך פעם ב־90 דקות. בשמש משטחים מגיעים ליותר מ־100 מעלות, ובצל לפחות ממינוס 100. בפנים נוח, כי מהנדסים חקרו איך החום עובר.',
      source: 'מקור: NASA, תחנת החלל ובקרת חום',
      promptBridge: 'מה בטיול דומה למה שבחלל? חברו.',
      bridgeQ: 'הטיול והחלל: אותה חידה',
      earthHead: 'בטיול', earthHeadIcon: 'sun',
      spaceHead: 'בתחנת החלל',
      pairs: [
        { id: 'side', earth: 'כיס הצד, מול השמש', earthIcon: 'sun', space: 'הצד שפונה לשמש', spaceIcon: 'thermo', why: 'צד אחד מקבל יותר חום.' },
        { id: 'inside', earth: 'בקבוק בתוך התרמיל', earthIcon: 'drop', space: 'הצד שלא פונה לשמש', spaceIcon: 'thermo', why: 'מוסתר מהשמש, מקבל פחות חום.' }
      ],
      decoys: [{ space: 'האסטרונאוטים שותים משקית', spaceIcon: 'drop', why: 'נכון, אבל לא קשור לשמש ולצל.' }],
      sparkTitle: 'ומה עם אדם?',
      spark: 'בחלל לומדים קודם איך החום עובר. ומה בדרך של אדם?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, כל צד מקבל חום אחר.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אדם רוצה להבין למה המים מתחממים, כדי לשתות מים נעימים בלי תרמיל כבד.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לאדם ולמשפחה שלו.' },
        { icon: 'search', label: 'מה מקשה עליו?', text: 'הרבה משתנה יחד, והיד מטעה.' },
        { icon: 'scale', label: 'מה הוא צריך?', text: 'מים זמינים ונעימים, ותרמיל קל.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'בכיס הצד המים התחממו הכי הרבה. מה תרצו לברר?',
      ask: ['בקבוק כהה בשמש מתחמם יותר?', 'כמה מהר המים מתחממים?', 'איפה עוד יש צל בתרמיל?'],
      hint: 'הסבירו לחבר: למה בקבוק אחד התחמם יותר?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

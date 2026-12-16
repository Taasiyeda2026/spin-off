// מרחב חקר: שתייה בטיול. כל הטקסט והנתונים של המשימה, בלי לוגיקה.
// מקור התוכן: challenge/cool-drink.html (״שתייה בטיול״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · ניסוי ראשון (מרגישים או מודדים?) · ניסוי שני (מה באמת שונה?) · מה חשוב? · שדר מהחלל · האתגר נחשף (כ־7 דקות).
import { restScene, TOUCH, trailScene, bottleMini, packScene, orbitScene, ORBIT } from '../../art/cool-drink.js';
import { stationScene } from '../../space/art.js';

const HOT = { level: .95, text: 'יותר מ־100°' }, COLD = { level: .04, text: 'פחות ממינוס 100°' }, MID = { level: .55, text: 'מתקרר…' };

export default {
  id: 'cool-drink',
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
      lines: ['שני בקבוקים, אותם מים, אותו תרמיל.', 'למה רק אחד התחמם?'],
      mission: 'המשימה שלכם: לגלות מה באמת שונה.',
      cta: 'יוצאים לשביל'
    } }] },

    // 2. ניסוי ראשון: מרגישים או מודדים?
    { steps: [{ mechanic: 'touch', config: {
      title: 'עצירה ראשונה',
      goal: 'אדם בודק ביד. אפשר לסמוך על היד?',
      scene: restScene, areas: TOUCH,
      labels: { a: 'בקבוק א׳, מכיס הצד', b: 'בקבוק ב׳, מהתא הפנימי', rock: 'הסלע החשוף בשמש' },
      prompt1: 'געו בשני הבקבוקים. איך הם מרגישים?',
      feel1: {
        a: { word: 'חמים', kind: 'warm', msg: 'בקבוק א׳ מרגיש חמים.' },
        b: { word: 'קריר', kind: 'cool', msg: 'בקבוק ב׳ מרגיש קריר.' }
      },
      prompt2: 'אדם נשען על סלע חם. געו בסלע.',
      handMsg: 'היד של אדם התחממה.',
      prompt3: 'עכשיו געו שוב בבקבוק א׳.',
      feel2: {
        a: { word: 'קריר?!', kind: 'cool' },
        b: { word: 'קר?!', kind: 'cold' }
      },
      surprise: 'הפתעה! עכשיו שניהם קרירים. הבקבוקים לא השתנו, היד השתנתה.',
      prompt4: 'אז מה נכון? בודקים במדחום.',
      measureLabel: 'מודדים במדחום',
      temps: { a: 28, b: 20 },
      conclusion: 'המדחום לא משתנה: 28° ו־20°. היד מטעה.',
      rememberKey: 'touch',
      discovery: { id: 'touch', icon: 'hand', text: 'היד מטעה. מדידה מראה כמה באמת.' },
      hints: ['געו בכל בקבוק.', 'געו בסלע שבשמש.', 'לחצו על המדחום.']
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
        { id: 'place', label: 'איפה', icon: 'sun', values: [{ id: 'side', label: 'כיס הצד' }, { id: 'inside', label: 'תא פנימי' }] },
        { id: 'color', label: 'צבע', icon: 'drop', values: [{ id: 'dark', label: 'כהה' }, { id: 'light', label: 'שקוף' }] },
        { id: 'water', label: 'מים', icon: 'thermo', values: [{ id: 'half', label: 'חצי' }, { id: 'full', label: 'מלא' }] }
      ],
      // a simple model of one hour on the trail: the side pocket meets the sun, a dark bottle takes more
      // heat in the sun, and less water warms up faster
      model: s => 18 + (s.place === 'side' ? 6 : 2) + (s.color === 'dark' ? (s.place === 'side' ? 2 : .5) : 0) + (s.water === 'half' ? 2 : 0),
      walkLabel: 'הולכים שעה',
      prompt1: 'שניהם יוצאים קרירים. לחצו כדי ללכת שעה.',
      firstMsg: 'בקבוק א׳ התחמם יותר. אבל שלושה דברים שונים!',
      prompt2: 'שנו את בקבוק א׳ עד שרק דבר אחד שונה, ולכו שוב.',
      diffText: n => n === 1 ? 'עכשיו רק דבר אחד שונה. אפשר לבדוק!' : n === 0 ? 'הבקבוקים זהים לגמרי.' : `${n} דברים שונים בין הבקבוקים`,
      tooMany: n => `עדיין ${n} דברים שונים. לא נדע מה גרם להבדל.`,
      none: 'הכול זהה. השאירו דבר אחד שונה.',
      results: {
        place: 'רק המקום שונה: בכיס הצד המים התחממו הרבה.',
        color: 'רק הצבע שונה: בתוך התרמיל כמעט אין הבדל!',
        water: 'רק כמות המים שונה: הבדל קטן.'
      },
      conclusion: 'משווים בהוגנות: רק דבר אחד שונה בכל פעם.',
      rememberKey: 'fair',
      discovery: { id: 'fair', icon: 'scale', text: 'כשהרבה משתנה יחד, לא יודעים מה גרם להבדל.' },
      hints: ['לחצו על ״הולכים שעה״.', 'געו בתכונה מסומנת של בקבוק א׳, כדי שתהיה כמו בבקבוק ב׳.', 'עכשיו לכו שוב.']
    } }] },

    // 4. מה חשוב? איפה לשים את הבקבוק
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'איפה לשים את הבקבוק?',
      goal: 'מה אדם באמת צריך?',
      scene: packScene, sceneClass: 'trade-pack',
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'deep', label: 'עמוק בתוך התרמיל', result: 'המים קרירים יותר. אבל כדי לשתות צריך לעצור ולחפש.', effect: 'deep', icon: 'clock' },
        { id: 'side', label: 'בכיס הצד', result: 'קל לשתות בדרך. אבל המים מתחממים בשמש.', effect: 'side', icon: 'sun' }
      ],
      conclusion: 'אדם צריך מים זמינים וגם נעימים, בלי תרמיל כבד.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'מים זמינים ונעימים, בלי תרמיל כבד.' }
    } }] },

    // 5. שדר מהחלל
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל יש שמש וצל.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לתחנת החלל…',
      story: 'תחנת החלל, 400 ק״מ מעלינו. אין שם אוויר שמרכך חום וקור.',
      console: { kind: 'orbit', title: 'מפת המסלול',
        scene: orbitScene, cx: ORBIT.cx, cy: ORBIT.cy, rx: ORBIT.rx, ry: ORBIT.ry,
        boxTitle: 'קופסה על התחנה',
        faces: { sun: 'הצד שפונה לשמש', shade: 'הצד השני' },
        stops: [
          { angle: 0, label: 'עכשיו: בשמש', dark: false, sun: HOT, shade: COLD },
          { angle: -125, label: 'עכשיו: השמש שוקעת', dark: false, sun: MID, shade: COLD },
          { angle: 180, label: 'עכשיו: בצל של כדור הארץ', dark: true, sun: COLD, shade: COLD }
        ],
        prompt: 'התחנה בשמש. געו בשני הצדדים של הקופסה.',
        faceMsg: { sun: 'הצד שפונה לשמש: חם מאוד!', shade: 'הצד השני: קר מאוד!' },
        sameTimeMsg: 'אותה קופסה, אותו רגע, שני צדדים שונים!',
        prompt2: 'המשיכו בהקפה. מה קורה בצל?',
        goLabel: 'ממשיכים בהקפה',
        foundMsg: 'לילה! בצל של כדור הארץ הכול מתקרר.',
        hints: ['געו בכל צד של הקופסה.', 'לחצו על ״ממשיכים בהקפה״, עד שהתחנה מגיעה לצל.'] },
      where: 'כל צד, ובכל רגע, מקבל חום אחר.',
      trueTag: 'זה קורה באמת',
      trueStory: 'התחנה מקיפה את כדור הארץ בערך פעם ב־90 דקות: 16 זריחות ו־16 שקיעות ביום. בחוץ, בשמש, משטחים מגיעים ליותר מ־100 מעלות, ובצל לפחות ממינוס 100. בפנים נוח, כי מהנדסים חקרו איך החום עובר.',
      source: 'מקור: NASA, עובדות על תחנת החלל ועל בקרת חום',
      promptBridge: 'מה דומה? געו בכל דבר מהטיול.',
      bridgeQ: 'הטיול והחלל: אותה חידה',
      earthHead: 'בטיול', earthHeadIcon: 'sun',
      spaceHead: 'בתחנת החלל',
      pairs: [
        { id: 'side', earth: 'כיס הצד, מול השמש', earthIcon: 'sun', space: 'הצד שפונה לשמש', spaceIcon: 'thermo', why: 'צד אחד מקבל יותר חום.' },
        { id: 'path', earth: 'שמש וצל לאורך השביל', earthIcon: 'arrow', space: 'יום ולילה בכל הקפה', spaceIcon: 'satellite', why: 'התנאים מתחלפים לאורך הדרך.' }
      ],
      sparkTitle: 'ומה עם אדם?',
      spark: 'בחלל קודם לומדים איך החום עובר. מה תרצו לברר על הדרך של אדם?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, כל צד ובכל רגע מקבל חום אחר.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אדם רוצה להבין למה המים מתחממים בדרך, כדי לשתות מים נעימים בלי תרמיל כבד.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לאדם ולמשפחה שלו.' },
        { icon: 'search', label: 'מה מקשה עליו?', text: 'הרבה משתנה יחד, והיד מטעה.' },
        { icon: 'scale', label: 'מה הוא צריך?', text: 'מים זמינים ונעימים, ותרמיל קל.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה בקבוק אחד התחמם יותר?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

// מרחב חקר: איתור ציוד. כל הטקסט והנתונים של המשימה, בלי לוגיקה.
// מקור התוכן: challenge/navigation-equipment.html (״איתור ציוד״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · ניסוי ראשון (איפה?) · ניסוי שני (איזה?) · מה חשוב? · שדר מהחלל · האתגר נחשף (כ־7 דקות).
import { hallScene, HALL, hallPlace, shelfRow, ROW, tagScene, tagUpdate, moduleScene, MODULE } from '../../art/navigation-equipment.js';
import { stationScene } from '../../space/art.js';

const SLOT_NAME = s => s[0] === 'b' ? `תיק על הספסל, מקום ${+s[1] + 1}` : `תיק במדף, שורה ${+s[1] + 1}, מקום ${+s[3] + 1}`;

export default {
  id: 'navigation-equipment',
  layout: 'ref',
  domain: 'navigate',
  domainName: 'ניווט ואיתור',
  title: 'איתור ציוד',
  article: 'navigation-equipment.html',
  domainHub: 'challenge-navigate.html',
  stages: [
    // 1. המשימה
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/navigation-equipment/scene.webp', imageSmall: 'assets/navigation-equipment/scene-640.webp',
      from: 'שדר מאולם הכדורסל',
      quote: '״איזה תיק הוא שלי?״',
      lines: ['באולם יש הרבה תיקים כחולים, כמעט זהים.', 'אורי צריך את שלו, בלי לפתוח תיקים.'],
      mission: 'המשימה שלכם: לגלות למה קשה למצוא אותו.',
      cta: 'נכנסים לאולם'
    } }] },

    // 2. ניסוי ראשון: איפה? הזיכרון של המקום לא מספיק
    { steps: [{ mechanic: 'shuffle', config: {
      title: 'האימון מתחיל',
      goal: 'אורי זוכר איפה הניח. זה מספיק?',
      scene: hallScene, place: hallPlace, slots: HALL.slots, bagW: HALL.bagW, bagLabel: SLOT_NAME,
      bags: [
        { id: 'o1', slot: 'r0c0' }, { id: 'o2', slot: 'r0c1' }, { id: 'o3', slot: 'r0c2' }, { id: 'o4', slot: 'r0c3' },
        { id: 'o5', slot: 'r1c0' }, { id: 'o6', slot: 'r1c1', coat: 'blue', coatOn: true }, { id: 'o7', slot: 'r1c2' },
        { id: 'p1', slot: 'b0', keychain: true }, { id: 'p2', slot: 'b1', bottle: true }, { id: 'ori', slot: 'b3', ribbon: 'full', coat: 'olive' },
        { id: 'n1', slot: 'door', hidden: true }, { id: 'n2', slot: 'door', hidden: true }, { id: 'n3', slot: 'door', hidden: true, coat: 'blue' },
        { id: 'n4', slot: 'door', hidden: true }, { id: 'n5', slot: 'door2', hidden: true, coat: 'olive' }
      ],
      timeFrom: '16:00',
      timeline: [
        { time: '16:10', moves: [{ id: 'n1', to: 'b2' }] },
        { time: '16:15', moves: [{ id: 'p1', to: 'r2c0' }, { id: 'p2', to: 'r2c1' }] },
        { time: '16:20', moves: [{ id: 'ori', to: 'r2c2' }] },
        { time: '16:25', moves: [{ id: 'n2', to: 'b0' }, { id: 'n3', to: 'b1' }] },
        { time: '16:30', moves: [{ id: 'n4', to: 'b3' }, { id: 'n5', to: 'r2c3' }] },
        { time: '16:40', coats: ['ori', 'n3', 'n5'] },
        { time: '16:45' }
      ],
      finalSlot: { o1: 'r0c0', o2: 'r0c1', o3: 'r0c2', o4: 'r0c3', o5: 'r1c0', o6: 'r1c1', o7: 'r1c2', p1: 'r2c0', p2: 'r2c1', ori: 'r2c2', n5: 'r2c3', n1: 'b2', n2: 'b0', n3: 'b1', n4: 'b3' },
      target: 'ori', remembered: 'n4',
      trail: 'M880 440 C 870 410, 760 384, 691 364',
      prompt1: 'זכרו איפה התיק של אורי, והתחילו את האימון.',
      startLabel: 'מתחילים את האימון',
      promptLapse: 'האימון רץ…',
      breakMsg: 'הפסקת שתייה!',
      prompt2: 'איפה התיק של אורי עכשיו? געו בתיק.',
      surprise: 'הפתעה! כאן הוא היה. עכשיו יש פה תיק אחר.',
      wrong: 'נראה אותו דבר, אבל לא של אורי.',
      gotIt: 'מצאתם! אבל אורי היה על המגרש ולא ראה.',
      replay: 'באימון מישהו הזיז את התיק למדף.',
      coachMsg: 'המאמן: ״העברנו תיקים לשורה התחתונה.״',
      conclusion: 'הזיכרון לא נכון, אבל המאמן ידע: מחפשים בשורה אחת.',
      rememberKey: 'moved',
      discovery: { id: 'moved', icon: 'arrow', text: 'כשציוד זז, הזיכרון לא מספיק.' },
      hints: {
        look: ['אורי הולך לשחק. מה יכול לקרות לתיק בזמן שהוא לא מסתכל?', 'התחילו את האימון, ועקבו אחרי התיק של אורי.'],
        find: ['איפה אורי השאיר את התיק? ומה קרה שם באימון?', 'הנה המקום שבו אורי הניח את התיק.']
      }
    } }] },

    // 3. ניסוי שני: איזה? סימן עוזר רק כשרואים אותו
    { steps: [{ mechanic: 'lens', config: {
      title: 'ארבעה תיקים. אחד של אורי.',
      goal: 'השורה סודרה מחדש. על הידית של אורי יש סרט ירוק.',
      scene: shelfRow, xs: ROW.xs, y: ROW.y, bagW: ROW.bagW, zoom: 2.1, bagLabel: 'תיק במדף',
      bags: [{ id: 'n5', coat: 'olive' }, { id: 'p1', keychain: true }, { id: 'p2', bottle: true }, { id: 'ori', ribbon: 'tip', coat: 'olive' }],
      target: 'ori',
      prompt: 'מהדלת כולם דומים. געו בתיק כדי להתקרב.',
      prompt2: 'מעיל מסתיר את הידית. איך רואים מתחתיו?',
      crouchLabel: 'להתכופף ולהסתכל מהצד', standLabel: 'לעמוד שוב',
      msgs: {
        p1: 'ירוק! אבל זה מחזיק מפתחות.',
        p2: 'בקבוק ירוק. להרבה ילדים יש כזה.'
      },
      plainMsg: 'מקרוב רואים: אין כאן סרט ירוק.',
      coatMsg: 'מעיל מכסה את הידית.',
      // off the shortest path: the other coat from below; Ori's bag seen from below before standing
      miss: { coatLow: 'מלמטה: אין סרט מתחת למעיל הזה.', lowFirst: 'משהו ירוק מציץ! ומה רואים כשעומדים?', prompt3: 'ומה רואים כשעומדים?' },
      foundMsg: 'מלמטה מציץ סרט ירוק! זה התיק של אורי.',
      conclusion: 'הסימן עזר רק מקרוב, ורק מזווית אחרת.',
      rememberKey: 'mark',
      discovery: { id: 'mark', icon: 'search', text: 'סימן עוזר רק כשרואים אותו.' },
      hints: { think: 'הסרט קטן. איפה הוא יכול להסתתר?', coat: 'נסו להתכופף ולהסתכל מלמטה.', look: 'בדקו מקרוב את התיקים שיש עליהם מעיל.' }
    } }] },

    // 4. מה חשוב? מה אורי באמת צריך
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה לשים על התיק?',
      goal: 'מה אורי באמת צריך?',
      scene: tagScene, update: tagUpdate, sceneClass: 'trade-tag',
      prompt: 'נסו את שלוש האפשרויות.',
      promptOther: 'נסו גם את האחרות.',
      think: 'מה כל אחת מהאפשרויות עושה לתיק של אורי?',
      options: [
        { id: 'loud', label: 'לכתוב שם וטלפון בגדול', result: 'קל למצוא, אבל כולם רואים את הפרטים.', effect: 'expose', icon: 'person' },
        { id: 'small', label: 'סרט ירוק קטן', result: 'פרטי, אבל מרחוק או מתחת למעיל לא רואים.', effect: 'small', icon: 'search' },
        { id: 'none', label: 'לא לסמן כלום', result: 'התיק נבלע בין תיקים זהים.', effect: 'blend', icon: 'question' }
      ],
      need: {
        q: 'מה אורי באמת צריך?',
        options: [
          { label: 'שכל אחד יוכל להחזיר לו את התיק', why: 'רק אם כולם רואים את הפרטים שלו.' },
          { label: 'לזהות מהר, בלי לחשוף פרטים', ok: true, why: 'שם גדול חושף, וסרט קטן לא נראה.' },
          { label: 'שאף אחד לא יידע שהתיק שלו', why: 'אז גם אורי לא מוצא אותו.' }
        ],
        think: 'מה היה טוב, ומה היה חסר, בכל אחת משלוש התוצאות?'
      },
      conclusion: 'אורי צריך גם וגם.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'אורי צריך זיהוי ברור לו, שלא חושף פרטים אישיים.' }
    } }] },

    // 5. שדר מהחלל: הסיפור הוא על תחנת החלל עצמה, ולכן הסצנה היא התחנה
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בתחנת החלל מחפשים ציוד.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לתחנת החלל…',
      story: 'תחנת החלל, 400 ק״מ מעלינו. גרים בה חודשים.',
      console: { kind: 'cargo', title: 'מצלמה בתוך התחנה',
        scene: moduleScene, cols: MODULE.cols, rows: MODULE.rows, w: MODULE.w, h: MODULE.h, floatAt: MODULE.float,
        empty: '9', zone: ['9', '10', '11'], bagLabel: 'תיק בד, שורה ומקום', floatLabel: 'תיק מרחף',
        prompt: 'הקרקע צריכה תיק חשוב. געו בתיק.',
        sameMsg: 'כולם לבנים ודומים! איזה מהם?',
        recordMsg: 'הרישום: ״בשורה האמצעית, מימין.״',
        prompt2: 'מצאו את המקום באזור המסומן.',
        outMsg: 'זה מחוץ לאזור המסומן.',
        notHereMsg: 'גם הוא לבן ודומה. זה המקום מהרישום?',
        emptyMsg: 'המקום ריק! התיק לא איפה שרשום.',
        prompt3: 'משהו מרחף שם… תפסו אותו!',
        foundMsg: 'תפסתם! הוציאו אותו ולא עדכנו את הרישום.',
        hints: ['געו באחד התיקים. אפשר לדעת לפי המראה איזה מהם צריך?', 'מה אומר הרישום? בדקו כל מקום באזור המסומן.', 'משהו זז בצד. געו בו.'] },
      where: 'הרישום אמר איפה, אבל התיק זז.',
      trueTag: 'זה קורה באמת',
      trueStory: 'הרבה ציוד בתחנה שמור בתיקי בד לבנים, כמעט זהים, עם תוויות קטנות. צוות על כדור הארץ רושם איפה כל פריט. כשמזיזים בלי לעדכן, מחפשים זמן רב. והכול מרחף, כי הכול נופל יחד עם התחנה.',
      source: 'מקור: NASA, ניהול הציוד בתחנת החלל הבינלאומית',
      promptBridge: 'בחרו דבר מהאולם, ומצאו את התאום שלו.',
      bridgeQ: 'האולם והחלל: אותה חידה',
      earthHead: 'באולם', earthHeadIcon: 'person',
      spaceHead: 'בתחנת החלל',
      pairs: [
        { id: 'same', earth: 'תיקים כחולים זהים', earthIcon: 'case', space: 'תיקי בד לבנים זהים', spaceIcon: 'case', why: 'כשהכול דומה, קשה לזהות.' },
        { id: 'moved', earth: 'מישהו הזיז את התיק', earthIcon: 'arrow', space: 'תיק שהוציאו ולא עדכנו ברישום', spaceIcon: 'article', why: 'כשהחפץ זז, הרישום לא עוזר.' },
        { id: 'hidden', earth: 'סרט קטן מתחת למעיל', earthIcon: 'search', space: 'תווית קטנה בין תיקים דחוסים', spaceIcon: 'search', why: 'סימן עוזר רק כשרואים אותו.' }
      ],
      decoys: [{ space: 'התחנה רחוקה מכדור הארץ', spaceIcon: 'satellite', why: 'נכון, אבל גם באולם הקרוב היה קשה.' }],
      sparkTitle: 'ומה עם אורי?',
      spark: 'מה עוד אורי צריך כדי למצוא את התיק?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל: איפה לחפש, ואיזה פריט.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אורי צריך למצוא את התיק ולדעת שהוא שלו, גם כשהוא זז.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לאורי ולילדים בקבוצה.' },
        { icon: 'search', label: 'מה מקשה עליו?', text: 'התיקים זהים וזזים, והסימן קטן ומוסתר.' },
        { icon: 'scale', label: 'מה הוא צריך?', text: 'לזהות מהר, בלי לפתוח תיקים ובלי לחשוף פרטים.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'איזו שאלה הייתם רוצים לבדוק?',
      ask: ['למה הזיכרון לא עזר?', 'מתי סימן לא עוזר?', 'אילו פרטים לא לחשוף?'],
      hint: 'הסבירו לחבר: למה קשה לאורי למצוא את התיק?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

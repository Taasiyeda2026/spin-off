// מרחב חקר: איתור ציוד. כל הטקסט והנתונים של המשימה, בלי לוגיקה.
// מקור התוכן: challenge/navigation-equipment.html (״איתור ציוד״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · ניסוי ראשון (איפה?) · ניסוי שני (איזה?) · מה חשוב? · שדר מהחלל · האתגר נחשף (כ־7 דקות).
import { hallScene, HALL, hallPlace, shelfRow, ROW, tagScene, moduleScene, MODULE } from '../../art/navigation-equipment.js';
import { stationScene } from '../../space/art.js';

const SLOT_NAME = s => s[0] === 'b' ? `תיק על הספסל, מקום ${+s[1] + 1}` : `תיק במדף, שורה ${+s[1] + 1}, מקום ${+s[3] + 1}`;

export default {
  id: 'navigation-equipment',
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
      lines: ['באולם יש הרבה תיקים כחולים, כמעט זהים.', 'אורי צריך את שלו, בלי לפתוח תיקים של אחרים.'],
      mission: 'המשימה שלכם: לגלות למה קשה למצוא אותו.',
      cta: 'נכנסים לאולם'
    } }] },

    // 2. ניסוי ראשון: איפה? הזיכרון של המקום לא מספיק
    { steps: [{ mechanic: 'shuffle', config: {
      title: 'האימון מתחיל',
      goal: 'אורי זוכר איפה הניח את התיק. זה מספיק?',
      scene: hallScene, place: hallPlace, slots: HALL.slots, bagW: HALL.bagW, bagLabel: SLOT_NAME,
      bags: [
        { id: 'o1', slot: 'r0c0' }, { id: 'o2', slot: 'r0c1' }, { id: 'o3', slot: 'r0c2' }, { id: 'o4', slot: 'r0c3' },
        { id: 'o5', slot: 'r1c0' }, { id: 'o6', slot: 'r1c1', coat: 'blue', coatOn: true }, { id: 'o7', slot: 'r1c2' },
        { id: 'p1', slot: 'b0', keychain: true }, { id: 'p2', slot: 'b1', bottle: true }, { id: 'ori', slot: 'b3', ribbon: 'full', coat: 'olive' },
        { id: 'n1', slot: 'door', hidden: true }, { id: 'n2', slot: 'door', hidden: true }, { id: 'n3', slot: 'door', hidden: true, coat: 'blue' },
        { id: 'n4', slot: 'door', hidden: true }, { id: 'n5', slot: 'door2', hidden: true }
      ],
      timeFrom: '16:00',
      timeline: [
        { time: '16:10', moves: [{ id: 'n1', to: 'b2' }] },
        { time: '16:15', moves: [{ id: 'p1', to: 'r2c0' }, { id: 'p2', to: 'r2c1' }] },
        { time: '16:20', moves: [{ id: 'ori', to: 'r2c2' }] },
        { time: '16:25', moves: [{ id: 'n2', to: 'b0' }, { id: 'n3', to: 'b1' }] },
        { time: '16:30', moves: [{ id: 'n4', to: 'b3' }, { id: 'n5', to: 'r2c3' }] },
        { time: '16:40', coats: ['ori', 'n3'] },
        { time: '16:45' }
      ],
      finalSlot: { o1: 'r0c0', o2: 'r0c1', o3: 'r0c2', o4: 'r0c3', o5: 'r1c0', o6: 'r1c1', o7: 'r1c2', p1: 'r2c0', p2: 'r2c1', ori: 'r2c2', n5: 'r2c3', n1: 'b2', n2: 'b0', n3: 'b1', n4: 'b3' },
      target: 'ori', remembered: 'n4',
      trail: 'M880 440 C 900 380, 800 330, 732 318',
      prompt1: 'אורי הניח את התיק בקצה הספסל. זכרו איפה, והתחילו את האימון.',
      startLabel: 'מתחילים את האימון',
      promptLapse: 'האימון רץ. עוד ילדים מגיעים…',
      breakMsg: 'הפסקת שתייה!',
      prompt2: 'איפה התיק של אורי עכשיו? געו בתיק.',
      surprise: 'הפתעה! כאן אורי הניח את התיק, אבל עכשיו יש פה תיק של ילד אחר.',
      wrong: 'נראה אותו דבר, אבל לא של אורי.',
      gotIt: 'מצאתם! עקבתם בעיניים. אבל אורי היה על המגרש, ולא ראה.',
      replay: 'מישהו הזיז את התיק למדף כדי לפנות מקום, ושם עליו מעיל.',
      conclusion: 'מה שאורי זכר כבר לא נכון. אבל עכשיו מחפשים רק בשורה אחת.',
      rememberKey: 'moved',
      discovery: { id: 'moved', icon: 'arrow', text: 'הזיכרון לא מספיק כשמזיזים את הציוד. מידע על המקום מצמצם את החיפוש.' },
      hints: ['לחצו על הכפתור, וצפו במה שקורה באימון.', 'כל התיקים דומים. נסו לנחש.', 'הנה המקום שבו אורי הניח את התיק.']
    } }] },

    // 3. ניסוי שני: איזה? סימן עוזר רק כשרואים אותו
    { steps: [{ mechanic: 'lens', config: {
      title: 'ארבעה תיקים. אחד של אורי.',
      goal: 'על הידית של אורי קשור סרט ירוק.',
      scene: shelfRow, xs: ROW.xs, y: ROW.y, bagW: ROW.bagW, zoom: 2.1, bagLabel: 'תיק במדף',
      bags: [{ id: 'p1', keychain: true }, { id: 'p2', bottle: true }, { id: 'ori', ribbon: 'tip', coat: 'olive' }, { id: 'n5' }],
      target: 'ori',
      prompt: 'מהדלת כולם נראים אותו דבר. געו בתיק כדי להתקרב.',
      prompt2: 'נסו להסתכל מזווית אחרת.',
      crouchLabel: 'להתכופף ולהסתכל מהצד', standLabel: 'לעמוד שוב',
      msgs: {
        p1: 'ירוק! אבל זה מחזיק מפתחות, לא סרט.',
        p2: 'בקבוק ירוק. להרבה ילדים יש כזה.'
      },
      plainMsg: 'מקרוב רואים: אין כאן סרט ירוק.',
      coatMsg: 'מעיל מכסה את הידית. מכאן לא רואים מה מתחתיו.',
      foundMsg: 'הנה! סרט ירוק מציץ מתחת למעיל. זה התיק של אורי!',
      conclusion: 'הסימן עזר רק מקרוב, ורק מזווית אחרת.',
      rememberKey: 'mark',
      discovery: { id: 'mark', icon: 'search', text: 'סימן עוזר רק כשרואים אותו: מרחוק הוא קטן, ודבר אחר יכול להסתיר אותו.' },
      hints: ['אורי קשר סרט ירוק על הידית. בדקו כל תיק מקרוב.', 'הסתכלו כאן, ונסו להתכופף.']
    } }] },

    // 4. מה חשוב? מה אורי באמת צריך
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה לשים על התיק?',
      goal: 'מה אורי באמת צריך?',
      scene: tagScene, sceneClass: 'trade-tag',
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'loud', label: 'לכתוב שם וטלפון בגדול', result: 'עכשיו כל האולם יודע את השם והטלפון של אורי.', effect: 'expose', icon: 'person' },
        { id: 'none', label: 'לא לסמן כלום', result: 'התיק נבלע בין תיקים זהים.', effect: 'blend', icon: 'question' }
      ],
      conclusion: 'אורי צריך לזהות את התיק מהר, בלי שכולם יראו פרטים אישיים.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'אורי צריך זיהוי ברור לו, שלא חושף פרטים אישיים.' }
    } }] },

    // 5. שדר מהחלל
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בתחנת החלל מחפשים ציוד.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לתחנת החלל…',
      story: 'תחנת החלל, 400 ק״מ מעלינו. גרים בה חודשים, עם המון ציוד.',
      console: { kind: 'cargo', title: 'מצלמה בתוך התחנה',
        scene: moduleScene, cols: MODULE.cols, rows: MODULE.rows, w: MODULE.w, h: MODULE.h, floatAt: MODULE.float,
        empty: '9', zone: ['9', '10', '11'], bagLabel: 'תיק בד, שורה ומקום', floatLabel: 'תיק מרחף',
        prompt: 'צוות הקרקע צריך תיק חשוב. געו בתיק.',
        sameMsg: 'כולם לבנים, ונראים אותו דבר!',
        recordMsg: 'הקרקע: ״לפי הרישום, הוא בשורה האמצעית, מימין.״',
        prompt2: 'מצאו את המקום שלו באזור המסומן.',
        outMsg: 'זה מחוץ לאזור המסומן.',
        notHereMsg: 'גם הוא לבן ודומה.',
        emptyMsg: 'המקום ריק! התיק לא איפה שהרישום אומר.',
        prompt3: 'משהו מרחף שם… תפסו אותו!',
        foundMsg: 'תפסתם! בחלל אין משקל, והתיק ריחף ממקומו.',
        hints: ['געו באחד התיקים.', 'חפשו באזור המסומן מקום ריק.', 'משהו זז בצד. געו בו.'] },
      where: 'הרישום אמר איפה, אבל חפצים זזים.',
      trueTag: 'זה קורה באמת',
      trueStory: 'הרבה מהציוד בתחנה שמור בתיקי בד לבנים, כמעט זהים. צוות על כדור הארץ רושם איפה כל פריט, ומעדכן כשהוא זז. ובכל זאת, יש חפצים שמחפשים ימים ושבועות. יש אפילו רשימת ״אבודים בחלל״.',
      source: 'מקור: NASA, צוות האחסון של תחנת החלל, 2017',
      promptBridge: 'מה דומה? געו בכל דבר מהאולם.',
      bridgeQ: 'האולם והחלל: אותה חידה',
      earthHead: 'באולם', earthHeadIcon: 'person',
      spaceHead: 'בתחנת החלל',
      pairs: [
        { id: 'same', earth: 'תיקים כחולים זהים', earthIcon: 'case', space: 'תיקי בד לבנים זהים', spaceIcon: 'case', why: 'כשהכול דומה, קשה לזהות.' },
        { id: 'moved', earth: 'מישהו הזיז את התיק', earthIcon: 'arrow', space: 'תיק שריחף ממקומו', spaceIcon: 'satellite', why: 'רישום לא עוזר כשהחפץ זז.' }
      ],
      sparkTitle: 'ומה עם אורי?',
      spark: 'גם בחלל צריך לדעת איפה לחפש, וגם איזה פריט. מה אורי צריך יותר?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל: לדעת איפה לחפש, ולזהות איזה פריט.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אורי צריך למצוא את התיק הנכון, גם כשמישהו הזיז אותו.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לאורי ולילדים בקבוצה.' },
        { icon: 'search', label: 'מה מקשה עליו?', text: 'התיקים זהים וזזים, והסימן קטן.' },
        { icon: 'scale', label: 'מה הוא צריך?', text: 'לזהות את התיק מהר, בלי לפתוח תיקים ובלי לחשוף פרטים.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה קשה לאורי למצוא את התיק?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

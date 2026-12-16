// מרחב חקר: האור בכיתה. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/leak-light.html (״האור בכיתה״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · מתי הבודק מגיע (התקלה נעלמת; שמים לב רק כשמסתכלים) · מה נחשב ״אירוע״ (הגדרה משנה את הספירה) · מה חשוב? · שדר מהחלל (ג׳ירוסקופ בהאבל) · האתגר נחשף.
import { dayScene, dayUpdate, minuteScene, minuteUpdate, DIPS, cornerScene, cornerUpdate, gyroScene, gyroUpdate } from '../../art/leak-light.js';
import { stationScene } from '../../space/art.js';

const count = min => DIPS.filter(([, w]) => w * 10 >= min - .01).length;
const S1 = {
  ok: 'איש התחזוקה הגיע. האור תקין לגמרי.',
  ok2: 'שוב תקין! בכל ביקור הכול נראה בסדר.',
  log: 'הפתעה! האור הבהב 5 פעמים באותו יום. דיווחו רק על 2, בשיעור אומנות, כשכולם הסתכלו על הפינה.',
  next: 'נסו שעה אחרת לביקור.',
  miss: { same: 'כבר ביקר בשעה הזאת. נסו שעה אחרת.' }
};
const S2 = {
  prompt: 'הזיזו את הסרגל: מכמה זמן חושך סופרים ״הבהוב״?',
  many: 'הילה סופרת כל הבהוב, גם קצרצר. היא ספרה 6.',
  few: 'החברה סופרת רק חושך ארוך. היא ספרה 1. אותם הבהובים!',
  agree: 'עכשיו שתיהן סופרות אותו דבר. הגדרה משותפת הופכת תצפיות לנתון.',
  try: 'הזיזו את הסרגל לצד השני.',
  miss: { early: 'קודם נסו שני קצוות של הסרגל.' }
};
const S3 = {
  prompt: 'האבל מודד את הסיבוב שלו בעזרת ג׳ירוסקופים. כמה זמן מסתכלים על הגרף?',
  hour: 'שעה אחת: הכול יציב. נראה תקין.',
  day: 'יום אחד: קפיצה אחת. אולי סתם מקרה?',
  week: 'הפתעה! בשבוע שלם הקפיצות חוזרות. רק מעקב ארוך מגלה תקלה שבאה והולכת.',
  miss: { short: 'נסו קודם זמן קצר יותר.' }
};

export default {
  id: 'leak-light',
  domain: 'leak',
  domainName: 'זיהוי תקלות',
  title: 'האור בכיתה',
  article: 'leak-light.html',
  domainHub: 'challenge-leak.html',
  sourceUrl: 'https://science.nasa.gov/missions/hubble/nasas-hubble-pauses-science-due-to-gyro-issue/',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/leak-light/scene.webp', imageSmall: 'assets/leak-light/scene-640.webp',
      from: 'שדר מהכיתה',
      quote: '״ראיתם? האור כבה לרגע!״',
      lines: ['האור מעל פינת היצירה מהבהב לפעמים.', 'כשאיש התחזוקה מגיע, הכול נראה תקין.'],
      mission: 'המשימה שלכם: לגלות למה קשה לתפוס תקלה שבאה והולכת.',
      cta: 'נכנסים לכיתה'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'light-day',
      title: 'מתי לבדוק?',
      goal: 'למה הכול תקין כשהבודק מגיע?',
      scene: dayScene, update: dayUpdate,
      init: { visit: -1, visits: [], log: false, flick: true },
      controls: [
        { c: 'visit', type: 'seg', label: 'מתי איש התחזוקה מגיע?', icon: 'clock', options: [{ v: 0, label: '9:10' }, { v: 1, label: '11:40' }, { v: 2, label: '13:20' }] },
        { c: 'log', label: 'מתעדים את כל היום', icon: 'search', primary: true, show: s => s.visits.length >= 2 }
      ],
      readout: s => ({ icon: 'check', label: 'ביקורים', value: s.visits.length ? `${s.visits.length}, הכול תקין` : 'עוד לא' }),
      prompt: 'ההבהוב קרה בשיעור אומנות. מתי להזמין את איש התחזוקה?',
      coach: 'c:visit',
      say: S1,
      act(s, a, t) {
        if (a.c === 'visit') {
          if (s.visits.includes(a.v)) return { toast: ['info', t.miss.same] };
          s.visit = a.v; s.flick = false; s.visits.push(a.v);
          const two = s.visits.length === 2;
          return two ? { toast: ['hint', t.ok2, 3200], prompt: 'ומה קרה כשאף אחד לא הסתכל?', coach: 'c:log' } : { toast: ['info', t.ok], prompt: t.next, coach: 'c:visit' };
        }
        if (a.c === 'log') { s.log = true; s.visit = -1; return { toast: ['hint', t.log, 5600], play: 'find', done: true }; }
      },
      hints: { visit: 'בחרו שעה לביקור.', log: 'לחצו ״מתעדים את כל היום״.' },
      hint(s) { return s.visits.length >= 2 ? [this.hints.log, 'c:log'] : [this.hints.visit, 'c:visit']; },
      conclusion: 'התקלה לא מחכה לבודק. ושמים לב אליה רק כשמסתכלים.',
      rememberKey: 'when',
      discovery: { id: 'when', icon: 'clock', text: 'תקלה שבאה והולכת נראית רק בתיעוד לאורך זמן.' },
      demo: [{ c: 'visit', v: 0 }, { c: 'visit', v: 0 }, { toast: /כבר ביקר/, what: 'same visit time' }, { c: 'visit', v: 1 }, { toast: /שוב תקין/, what: 'fine at every visit' }, { shot: '02a-visits' }, { c: 'log' }, { toast: /5 פעמים/, what: 'the light flickered when nobody looked' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'light-count',
      title: 'מה נחשב הבהוב?',
      goal: 'למה הילה וחברתה ספרו מספר אחר?',
      scene: minuteScene, update: minuteUpdate,
      init: { min: 10, hila: null, friend: null, agreed: false },
      controls: [
        { c: 'min', type: 'slider', label: 'חושך של לפחות', min: 2, max: 30, step: 1, text: v => `${(v / 10).toFixed(1)} שנ׳`, lessLabel: 'פחות זמן', moreLabel: 'יותר זמן' },
        { c: 'agree', label: 'קובעים הגדרה אחת', icon: 'check', primary: true, show: s => s.hila != null && s.friend != null }
      ],
      readout: s => ({ icon: 'bolt', label: 'נספרו', value: `${count(s.min)} הבהובים` }),
      prompt: S2.prompt,
      coach: 'c:min',
      say: S2,
      act(s, a, t) {
        if (a.c === 'min') {
          s.min = a.v;
          const n = count(a.v);
          if (n >= 6 && s.hila == null) { s.hila = 6; return { toast: ['info', t.many, 3200], prompt: s.friend == null ? t.try : null, coach: s.friend == null ? null : 'c:agree' }; }
          if (n <= 1 && s.friend == null) { s.friend = 1; return { toast: ['hint', t.few, 3800], play: 'find', prompt: s.hila == null ? t.try : null, coach: s.hila == null ? null : 'c:agree' }; }
          return { silent: true };
        }
        if (a.c === 'agree') { s.agreed = true; return { toast: ['good', t.agree, 4200], done: true }; }
      },
      hints: { low: 'הזיזו את הסרגל עד הסוף לצד ״פחות זמן״.', high: 'הזיזו את הסרגל עד הסוף לצד ״יותר זמן״.', agree: 'לחצו ״קובעים הגדרה אחת״.' },
      hint(s) { const H = this.hints; return s.hila == null ? [H.low, 'c:min'] : s.friend == null ? [H.high, 'c:min'] : [H.agree, 'c:agree']; },
      conclusion: 'אותם הבהובים, ספירה אחרת. קודם מסכימים מה סופרים.',
      rememberKey: 'define',
      discovery: { id: 'define', icon: 'bolt', text: 'כדי לספור אירועים, צריך הגדרה שכולם מסכימים עליה.' },
      demo: [{ c: 'min', v: 2 }, { toast: /ספרה 6/, what: 'counting every flicker' }, { c: 'min', v: 25 }, { toast: /אותם הבהובים/, what: 'the same flickers, another count' }, { shot: '03a-count' }, { c: 'agree' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה עושים עם הפינה?',
      goal: 'מה חשוב עד שאיש התחזוקה יבדוק?',
      scene: cornerScene, update: cornerUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'close', label: 'סוגרים את הפינה', result: 'אף אחד לא עובד מתחת לאור. אבל צפוף בשולחנות האחרים.', effect: 'close', icon: 'x' },
        { id: 'stay', label: 'ממשיכים לעבוד שם', result: 'נוח ומרווח. אבל ילדים יושבים מתחת לאור שמהבהב.', effect: 'stay', icon: 'person' }
      ],
      conclusion: 'המורה רוצה תאורה יציבה ובטוחה. ואיש התחזוקה צריך לדעת מתי זה קורה.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'צריך לשמור על הילדים, וגם לאסוף מידע ממקום בטוח.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, יש תקלות שבאות והולכות.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לטלסקופ החלל…',
      story: 'טלסקופ החלל האבל מסתובב בעדינות כדי לכוון אל כוכבים רחוקים.',
      console: { kind: 'sim', play: 'light-gyro', title: 'מסך הג׳ירוסקופ',
        scene: gyroScene, update: gyroUpdate,
        init: { span: '', seen: [] },
        controls: [{ c: 'span', type: 'seg', label: 'כמה זמן מסתכלים?', icon: 'clock', options: [{ v: 'hour', label: 'שעה' }, { v: 'day', label: 'יום' }, { v: 'week', label: 'שבוע' }] }],
        prompt: S3.prompt, coach: 'c:span',
        say: S3,
        act(s, a, t) {
          if (a.c !== 'span') return {};
          if (a.v === 'week' && !s.seen.length) return { toast: ['info', t.miss.short] };
          s.span = a.v;
          if (!s.seen.includes(a.v)) s.seen.push(a.v);
          if (a.v === 'week') return { toast: ['hint', t.week, 4600], done: true, play: 'find' };
          return { toast: ['info', t[a.v]], coach: 'c:span' };
        },
        hints: { short: 'בחרו ״שעה״ או ״יום״.', week: 'בחרו ״שבוע״.' },
        hint(s) { return s.seen.length ? [this.hints.week, 'c:span'] : [this.hints.short, 'c:span']; },
        demo: [{ c: 'span', v: 'week' }, { toast: /זמן קצר/, what: 'start short' }, { c: 'span', v: 'hour' }, { c: 'span', v: 'day' }, { c: 'span', v: 'week' }, { toast: /חוזרות/, what: 'only a long record shows the pattern' }] },
      where: 'בשעה אחת הכול נראה תקין. רק בשבוע רואים את הבעיה.',
      trueTag: 'זה קורה באמת',
      trueStory: 'ב־2024 אחד הג׳ירוסקופים של האבל נתן לפעמים קריאות שגויות. הטלסקופ עצר כמה פעמים את עבודתו לבטיחות. המהנדסים עקבו אחרי הנתונים לאורך זמן, ושינו את דרך העבודה כדי להמשיך לצלם.',
      source: 'מקור: NASA, האבל עוצר בגלל ג׳ירוסקופ',
      promptBridge: 'מה דומה? געו בכל דבר מהכיתה.',
      bridgeQ: 'הכיתה והטלסקופ: אותה חידה',
      earthHead: 'בכיתה', earthHeadIcon: 'search',
      spaceHead: 'בהאבל',
      pairs: [
        { id: 'gone', earth: 'אור תקין בביקור', earthIcon: 'check', space: 'שעה אחת של גרף יציב', spaceIcon: 'gauge', why: 'בדיקה קצרה מפספסת תקלה שבאה והולכת.' },
        { id: 'record', earth: 'תיעוד של כל היום', earthIcon: 'clock', space: 'מעקב של שבוע', spaceIcon: 'satellite', why: 'רק לאורך זמן רואים מה חוזר.' }
      ],
      sparkTitle: 'ומה עם הילה?',
      spark: 'איזה תיעוד יעזור לאיש התחזוקה, בלי שאף ילד יתקרב לחשמל?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, מעקב ארוך חושף תקלה שבאה והולכת.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'קשה לתפוס הבהוב שבא והולך, וכל אחד מתאר אותו אחרת.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'למורה, לאיש התחזוקה ולילדי הכיתה.' },
        { icon: 'search', label: 'מה מקשה?', text: 'התקלה נעלמת, ושמים לב רק כשמסתכלים.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'תיעוד מוסכם: מתי, כמה זמן ואיפה.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה הילה וחברתה ספרו מספר אחר?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

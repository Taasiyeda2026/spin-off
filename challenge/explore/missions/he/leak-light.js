// מרחב חקר: האור בכיתה. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/leak-light.html (״האור בכיתה״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · מתי הבודק מגיע (התקלה נעלמת; שמים לב רק כשמסתכלים) · מה נחשב ״אירוע״ (הגדרה משנה את הספירה) · מה חשוב? · שדר מהחלל (ג׳ירוסקופ בהאבל) · האתגר נחשף.
import { initTheme, dayScene, dayUpdate, minuteScene, minuteUpdate, DIPS, cornerScene, cornerUpdate, gyroScene, gyroUpdate } from '../../art/leak-light.js';
import { craftScene } from '../../space/art.js';

initTheme();

const count = min => DIPS.filter(([, w]) => w >= min).length;
const S1 = {
  ok: 'האור תקין לגמרי.',
  art: 'בשיעור אומנות, ובדיוק אז תקין!',
  ok2: 'שוב תקין! בכל ביקור הכול בסדר.',
  log: 'הפתעה! האור הבהב 5 פעמים. שמו לב רק ל־2, בשיעור אומנות, כשכולם הסתכלו.',
  next: 'נסו שעה אחרת לביקור.',
  miss: { same: 'כבר ביקר בשעה הזאת.' }
};
const S2 = {
  many: 'כך סופרת הילה: כל חושך. 5 הבהובים.',
  few: 'החברה סופרת רק חושך ארוך: 1. אותם הבהובים!',
  mid: n => `כך נספרו ${n}.`,
  agree: 'עכשיו שתיהן סופרות אותו דבר.',
  try: 'נסו גם את הצד השני.'
};
const S3 = {
  hour: 'שעה אחת: הכול יציב.',
  day: 'יום אחד: קפיצה אחת.',
  week: 'שבוע שלם: 5 קפיצות, בזמנים שונים.',
  found: 'נכון! הקפיצות חוזרות. רק מעקב ארוך גילה.',
  miss: {
    early: 'איך תדעו? הסתכלו גם על זמן ארוך יותר.',
    once: 'כמה קפיצות יש בשבוע?'
  }
};

export default {
  id: 'leak-light',
  layout: 'ref',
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
      lines: ['הילה ראתה: האור בפינת היצירה כבה לרגע.', 'אבל כשאיש התחזוקה בודק, האור דולק כרגיל.'],
      mission: 'המשימה שלכם: לגלות למה איש התחזוקה לא מוצא כלום.',
      cta: 'נכנסים לכיתה'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'light-day',
      title: 'מתי לבדוק?',
      goal: 'למה הכול תקין כשהבודק מגיע?',
      scene: dayScene, update: dayUpdate,
      init: { visit: -1, visits: [], log: false, flick: true },
      controls: [
        { c: 'visit', type: 'seg', label: 'מתי איש התחזוקה מגיע?', icon: 'clock', options: [{ v: 0, label: '9:10' }, { v: 1, label: '11:00, אומנות' }, { v: 2, label: '11:40' }, { v: 3, label: '13:20' }] },
        { c: 'log', label: 'מתעדים את כל היום', icon: 'search', primary: true, show: s => s.visits.length >= 2 }
      ],
      readout: s => ({ icon: 'check', label: 'ביקורים', value: s.visits.length ? `${s.visits.length}, הכול תקין` : 'עוד לא' }),
      prompt: 'מתי להזמין את איש התחזוקה?',
      say: S1,
      act(s, a, t) {
        if (a.c === 'visit') {
          if (s.visits.includes(a.v)) return { toast: ['info', t.miss.same] };
          s.visit = a.v; s.flick = false; s.visits.push(a.v);
          const two = s.visits.length === 2, msg = a.v === 1 ? t.art : two ? t.ok2 : t.ok;
          return two ? { toast: ['hint', msg, 3400], prompt: 'ומה קרה כשאף אחד לא הסתכל?' } : { toast: ['info', msg], prompt: t.next };
        }
        if (a.c === 'log') { s.log = true; s.visit = -1; return { toast: ['hint', t.log, 5600], play: 'find', done: true }; }
      },
      hints: { visit: 'בחרו שעה לביקור.', log: 'לחצו ״מתעדים את כל היום״.', thinkVisit: 'מתי האור מהבהב? האם הוא מהבהב כל הזמן?', thinkLog: 'בכל ביקור הכול תקין. איך אפשר לדעת מה קורה כשאיש התחזוקה לא שם?' },
      hint(s) { return s.visits.length >= 2 ? [this.hints.log, 'c:log', this.hints.thinkLog] : [this.hints.visit, 'c:visit', this.hints.thinkVisit]; },
      conclusion: 'התקלה לא מחכה לבודק.',
      rememberKey: 'when',
      discovery: { id: 'when', icon: 'clock', text: 'תקלה שבאה והולכת נראית רק בתיעוד לאורך זמן.' },
      paths: [{ name: 'same visit twice', demo: [{ c: 'visit', v: 0 }, { wait: 300 }, { c: 'visit', v: 0 }, { toast: /כבר ביקר/ }] }],
      demo: [{ c: 'visit', v: 1 }, { toast: /אומנות, ובדיוק/, what: 'fine even in the art lesson' }, { c: 'visit', v: 2 }, { toast: /שוב תקין/, what: 'fine at every visit' }, { shot: '02a-visits' }, { c: 'log' }, { toast: /5 פעמים/, what: 'the light flickered when nobody looked' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'light-count',
      title: 'מה נחשב הבהוב?',
      goal: 'למה הילה וחברתה ספרו מספר אחר?',
      scene: minuteScene, update: minuteUpdate,
      init: { min: 2, hila: null, friend: null, agreed: false },
      controls: [
        { c: 'min', type: 'seg', label: 'סופרים חושך של לפחות', icon: 'clock', options: [{ v: 1, label: 'שנייה' }, { v: 2, label: '2 שניות' }, { v: 3, label: '3 שניות' }, { v: 5, label: '5 שניות' }] },
        { c: 'agree', label: 'קובעים הגדרה אחת', icon: 'check', primary: true, show: s => s.hila != null && s.friend != null }
      ],
      readout: s => ({ icon: 'bolt', label: 'נספרו', value: `${count(s.min)} הבהובים` }),
      predict: { q: 'הילה ספרה 5. כמה תספור החברה?', options: [
        { v: '5', label: '5' },
        { v: 'less', label: 'פחות', ok: true },
        { v: 'more', label: 'יותר' }
      ] },
      prompt: 'מכמה שניות של חושך סופרים ״הבהוב״?',
      say: S2,
      act(s, a, t) {
        if (a.c === 'min') {
          s.min = a.v;
          const n = count(a.v);
          if (n >= 5 && s.hila == null) { s.hila = n; return { toast: ['info', t.many, 3200], prompt: s.friend == null ? t.try : null }; }
          if (n <= 1 && s.friend == null) { s.friend = n; return { toast: ['hint', t.few, 3800], play: 'find', prompt: s.hila == null ? t.try : null }; }
          return { toast: ['info', t.mid(n), 2200] };
        }
        if (a.c === 'agree') { s.agreed = true; return { toast: ['good', t.agree, 4200], done: true }; }
      },
      hints: { low: 'בחרו ״שנייה״, ובדקו כמה נספרו.', high: 'בחרו ״5 שניות״, ובדקו כמה נספרו.', agree: 'בחרו הגדרה אחת, ולחצו ״קובעים הגדרה אחת״.',
        thinkCount: 'הילה סופרת כל חושך, גם קצר. החברה רק חושך ארוך. מה כל אחת מהן תספור?', thinkAgree: 'אם כל אחת סופרת אחרת, אפשר להשוות בין הספירות שלהן?' },
      hint(s) { const H = this.hints; return s.hila == null ? [H.low, 'c:min', H.thinkCount] : s.friend == null ? [H.high, 'c:min', H.thinkCount] : [H.agree, 'c:agree', H.thinkAgree]; },
      conclusion: 'אותם הבהובים, ספירה אחרת.',
      rememberKey: 'define',
      discovery: { id: 'define', icon: 'bolt', text: 'כדי לספור אירועים, צריך הגדרה שכולם מסכימים עליה.' },
      paths: [{ name: 'choose thresholds in reverse order', demo: [{ c: 'min', v: 5 }, { toast: /החברה סופרת רק חושך ארוך/ }, { c: 'min', v: 1 }, { toast: /כך סופרת הילה/ }, { c: 'agree' }, { toast: /עכשיו שתיהן/ }] }],
      demo: [{ c: 'min', v: 1 }, { toast: /כך סופרת הילה/, what: 'counting every flicker' }, { c: 'min', v: 3 }, { toast: /נספרו 2/, what: 'a middle definition' }, { c: 'min', v: 5 }, { toast: /אותם הבהובים/, what: 'the same flickers, another count' }, { shot: '03a-count' }, { c: 'agree' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה עושים עם הפינה?',
      goal: 'מה חשוב עד שאיש התחזוקה יבדוק?',
      scene: cornerScene, update: cornerUpdate,
      prompt: 'נסו את שתי האפשרויות, והשוו.',
      think: 'מה יקרה לילדים, ומה יקרה לתקלה, בכל אפשרות?',
      options: [
        { id: 'close', label: 'סוגרים את הפינה', result: 'אף אחד לא מתחת לאור. אבל צפוף, והתקלה עדיין שם.', effect: 'close', icon: 'x' },
        { id: 'stay', label: 'ממשיכים לעבוד שם', result: 'נוח, אבל ילדים מתחת לאור שמהבהב.', effect: 'stay', icon: 'person' }
      ],
      need: { q: 'מה יעזור עד שהאור יתוקן?', think: 'בשתי האפשרויות משהו חסר. מה ישמור על הילדים, וגם יעזור לתקן?', hint: 'בחרו את מה שעוזר בשני המקרים.', options: [
        { label: 'לסגור את הפינה לתמיד', why: 'בטוח, אבל התקלה לא תתוקן.' },
        { label: 'ילדים בטוחים, ואיש תחזוקה שיודע מתי זה קורה', ok: true, why: 'כך הילדים בטוחים, ואפשר לתפוס את התקלה.' },
        { label: 'להמשיך לעבוד כרגיל', why: 'ילדים יהיו מתחת לאור שמהבהב.' }
      ] },
      conclusion: 'בטיחות עכשיו, ומידע לתיקון.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'לשמור על הילדים, וגם לדעת מתי האור מהבהב.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, יש תקלות שבאות והולכות.',
      scene: uid => craftScene(uid, 'leak-light/hubble-telescope', { label: 'טלסקופ החלל האבל מעל כדור הארץ', w: 330, y: 140 }),
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לטלסקופ החלל…',
      story: 'האבל מקיף את כדור הארץ, ואין בו אנשים. כדי לצלם כוכבים, הוא מכוון בדיוק.',
      console: { kind: 'sim', play: 'light-gyro', title: 'מסך הג׳ירוסקופ',
        scene: gyroScene, update: gyroUpdate,
        init: { span: '', seen: [], ans: '' },
        controls: [
          { c: 'span', type: 'seg', label: 'כמה זמן מסתכלים?', icon: 'clock', options: [{ v: 'hour', label: 'שעה' }, { v: 'day', label: 'יום' }, { v: 'week', label: 'שבוע' }] },
          { c: 'ans', type: 'seg', label: 'אז מה קורה לג׳ירוסקופ?', icon: 'question', show: s => s.seen.length > 0, options: [{ v: 'once', label: 'קפץ פעם אחת, במקרה' }, { v: 'again', label: 'קופץ שוב ושוב' }] }
        ],
        prompt: 'הג׳ירוסקופ קפץ. מקרה, או שזה חוזר? בחרו כמה זמן להסתכל.',
        say: S3,
        act(s, a, t) {
          if (a.c === 'span') {
            s.span = a.v;
            if (!s.seen.includes(a.v)) s.seen.push(a.v);
            return { toast: ['info', t[a.v], 2800] };
          }
          if (a.c !== 'ans') return {};
          s.ans = a.v;
          if (!s.seen.includes('week')) return { toast: ['info', t.miss.early, 3200] };
          if (a.v === 'once') return { toast: ['info', t.miss.once, 3400] };
          return { toast: ['hint', t.found, 4600], done: true, play: 'find' };
        },
        hints: { span: 'בחרו זמן ארוך יותר, ובדקו את הגרף.', ans: 'ענו: מה קורה לג׳ירוסקופ?', thinkSpan: 'קפיצה אחת ביום. איך אפשר לדעת אם היא תחזור?', thinkAns: 'כמה קפיצות ראיתם בשבוע? מה זה אומר?' },
        hint(s) { return s.seen.includes('week') ? [this.hints.ans, 'c:ans', this.hints.thinkAns] : [this.hints.span, 'c:span', this.hints.thinkSpan]; },
        paths: [
          { name: 'a week, then once', demo: [{ c: 'span', v: 'week' }, { c: 'ans', v: 'once' }, { toast: /כמה קפיצות/ }] },
          { name: 'answer too early, then observe a week', demo: [{ c: 'span', v: 'day' }, { c: 'ans', v: 'once' }, { toast: /זמן ארוך יותר/ }, { c: 'span', v: 'week' }, { c: 'ans', v: 'again' }, { toast: /הקפיצות חוזרות/ }, { see: '.tx-true' }] }
        ],
        demo: [{ c: 'span', v: 'day' }, { toast: /קפיצה אחת/, what: 'one jump in a day' }, { c: 'ans', v: 'once' }, { toast: /זמן ארוך/, what: 'how would you know?' }, { c: 'span', v: 'week' }, { c: 'ans', v: 'again' }, { toast: /חוזרות/, what: 'only a long record shows the pattern' }] },
      where: 'בשעה אחת הכול תקין. רק בשבוע רואים.',
      trueTag: 'זה קרה באמת',
      trueStory: 'ב־2024 ג׳ירוסקופ בהאבל נתן קריאות שגויות והטלסקופ עבר למצב בטוח. ב־29 באפריל הוא חזר לפעול עם שלושת הג׳ירוסקופים. הוא יכול לעבוד גם עם אחד, אם יהיה צורך.',
      source: 'מקור: NASA, האבל עוצר בגלל ג׳ירוסקופ',
      promptBridge: 'מצאו לכל דבר מהכיתה תאום בהאבל.',
      bridgeQ: 'הכיתה והטלסקופ: אותה חידה',
      earthHead: 'בכיתה', earthHeadIcon: 'search',
      spaceHead: 'בהאבל',
      pairs: [
        { id: 'gone', earth: 'אור תקין בביקור', earthIcon: 'check', space: 'שעה אחת של גרף יציב', spaceIcon: 'gauge', why: 'בדיקה קצרה מפספסת תקלה שבאה והולכת.' },
        { id: 'record', earth: 'תיעוד של כל היום', earthIcon: 'clock', space: 'מעקב של שבוע', spaceIcon: 'satellite', why: 'רק לאורך זמן רואים מה חוזר.' }
      ],
      decoys: [{ space: 'אסטרונאוט שבודק את הטלסקופ כל יום', spaceIcon: 'person', why: 'אין אנשים ליד האבל. בודקים אותו מכדור הארץ.' }],
      sparkTitle: 'ומה עם הילה?',
      spark: 'הילה ראתה, ואיש התחזוקה לא. מה עוד תרצו לדעת על האור?',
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
        { icon: 'scale', label: 'מה הם צריכים?', text: 'לדעת מה קורה כשאף אחד לא בודק.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'איך תופסים תקלה כשאף אחד לא מסתכל? מה תבררו קודם?',
      ask: ['האם האור מהבהב גם כשהכיתה ריקה?', 'האם ההבהוב קורה בשעות מסוימות?', 'האם גם אורות אחרים מהבהבים?'],
      hint: 'הסבירו לחבר: למה הילה וחברתה ספרו מספר אחר?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

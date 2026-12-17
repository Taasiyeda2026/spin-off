// מרחב חקר: קשר בין קבוצות בשטח. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/message-field.html (״קשר בין קבוצות בשטח״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · שתי מפות (לכל קבוצה חלק מהתמונה) · נשלח או התקבל (מחפשים קליטה בלי להתרחק) · מה חשוב? · שדר מהחלל (פקודה למאדים) · האתגר נחשף.
import { mapScene, mapUpdate, SPOTS, hillScene, hillUpdate, restScene, restUpdate, roverScene, roverUpdate, FAR } from '../../art/message-field.js';
import { stationScene } from '../../space/art.js';

const S1 = {
  rest: 'קבוצה א׳: הגענו לפינת המנוחה כבר ב־13:20.',
  shade: 'קבוצה א׳: ליד החניון יש צל טוב יותר.',
  bridge: 'קבוצה ב׳: הגשר רטוב! הולכים מסביב.',
  late: 'קבוצה ב׳: נגיע לפינת המנוחה רק ב־14:30.',
  other: 'עכשיו עברו למפה של הקבוצה השנייה.',
  alone: 'הפתעה! כל קבוצה החליטה נכון לפי מה שידעה, והן לא נפגשו.',
  miss: { fog: 'את זה הקבוצה הזאת לא רואה. עברו למפה השנייה.' }
};
const S2 = {
  prompt: 'המדריך רוצה לעדכן את המדריכה. שלחו הודעה.',
  wait: 'אין קליטה. ההודעה מחכה בתור.',
  sent: 'קליטה לרגע! ההודעה נשלחה. אבל האם הגיעה?',
  far: 'רחוק מדי! המדריך לא רואה את הילדים.',
  climb: 'עלו קצת בשביל, בלי לאבד את הילדים מהעין.',
  little: 'עדיין אין קליטה.',
  ack: 'הפתעה! רק כשהגיעה תשובה, יודעים שההודעה התקבלה.',
  miss: { nosig: 'כאן אין קליטה. גם תשובה לא תגיע.' }
};
const S3 = {
  prompt: 'הרובוט נוסע אל מצוק. בחרו איפה הוא ושלחו ״עצור!״.',
  moon: 'בירח: שנייה אחת. הרובוט נעצר מיד.',
  near: 'מאדים קרוב: 3 דקות! נעצר ממש ליד המצוק.',
  far: 'הפתעה! 22 דקות בדרך. הרובוט כבר הגיע לקצה המצוק!',
  miss: { first: 'נסו קודם מקום קרוב יותר.' }
};

export default {
  id: 'message-field',
  domain: 'message',
  domainName: 'תקשורת מרחוק',
  title: 'קשר בין קבוצות בשטח',
  article: 'message-field.html',
  domainHub: 'challenge-message.html',
  sourceUrl: 'https://esa.int/ESA_Multimedia/Images/2020/07/Time_delay_between_Mars_and_Earth',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/message-field/scene.webp', imageSmall: 'assets/message-field/scene-640.webp',
      from: 'שדר מהפארק',
      quote: '״אפשר לעדכן את הקבוצה השנייה?״',
      lines: ['שתי קבוצות בשני שבילים, בלי קליטה.', 'צריך להיפגש בפינת המנוחה ב־14:00.'],
      mission: 'המשימה שלכם: לגלות מה צריך לעבור בין הקבוצות.',
      cta: 'יוצאים לשביל'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'field-maps',
      title: 'לכל קבוצה חצי מפה',
      goal: 'מה כל קבוצה יודעת, ומה היא לא יודעת?',
      scene: mapScene, update: mapUpdate,
      init: { view: 'a', found: [], alone: false },
      hits: Object.entries(SPOTS).map(([k, [x, y, g]]) => ({ k, area: [x - 80, y - 110, 160, 150], label: `מה קבוצה ${g}׳ יודעת כאן` })),
      controls: [
        { c: 'view', type: 'seg', label: 'המפה של', icon: 'search', options: [{ v: 'a', label: 'קבוצה א׳' }, { v: 'b', label: 'קבוצה ב׳' }] },
        { c: 'alone', label: 'מה יקרה אם כל אחת תחליט לבד?', icon: 'question', primary: true, show: s => s.found.length === 4 }
      ],
      readout: s => ({ icon: 'search', label: 'גילויים', value: `${s.found.length} מתוך 4` }),
      prompt: 'געו בסימנים על המפה של קבוצה א׳.',
      coach: 'k:rest',
      say: S1,
      act(s, a, t) {
        if (a.c === 'view') { s.view = a.v; return { coach: `k:${a.v === 'a' ? (s.found.includes('rest') ? 'shade' : 'rest') : (s.found.includes('bridge') ? 'late' : 'bridge')}` }; }
        if (a.c === 'alone') { s.alone = true; return { toast: ['hint', t.alone, 4800], play: 'find', done: true }; }
        if (!a.k) return {};
        const g = SPOTS[a.k][2] === 'א' ? 'a' : 'b';
        if (g !== s.view) return { toast: ['info', t.miss.fog] };
        if (s.found.includes(a.k)) return {};
        s.found.push(a.k);
        const mine = Object.keys(SPOTS).filter(x => (SPOTS[x][2] === 'א' ? 'a' : 'b') === s.view);
        const left = mine.find(x => !s.found.includes(x));
        return { toast: ['info', t[a.k], 3000], prompt: left ? null : s.found.length < 4 ? t.other : null, coach: left ? `k:${left}` : s.found.length < 4 ? 'c:view' : 'c:alone' };
      },
      hints: { look: 'געו בסימן על המפה הפתוחה.', other: 'עברו למפה של הקבוצה השנייה.', alone: 'לחצו על הכפתור הגדול.' },
      hint(s) {
        const H = this.hints, open = Object.keys(SPOTS).find(x => (SPOTS[x][2] === 'א' ? 'a' : 'b') === s.view && !s.found.includes(x));
        return s.found.length === 4 ? [H.alone, 'c:alone'] : open ? [H.look, `k:${open}`] : [H.other, 'c:view'];
      },
      conclusion: 'לכל קבוצה יש מידע שהשנייה צריכה.',
      rememberKey: 'half',
      discovery: { id: 'half', icon: 'search', text: 'כל קבוצה מחזיקה חלק מהתמונה. צריך לשתף בשני הכיוונים.' },
      demo: [{ shot: '02s-mapA' }, { k: 'rest' }, { k: 'shade' }, { c: 'view', v: 'b' }, { k: 'bridge' }, { k: 'late' }, { shot: '02a-maps' }, { c: 'alone' }, { toast: /לא נפגשו/, what: 'each decided alone, nobody met' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'field-ack',
      title: 'נשלח, או התקבל?',
      goal: 'איך יודעים שהעדכון הגיע?',
      scene: hillScene, update: hillUpdate,
      init: { h: 0, queued: false, sent: false, acked: false },
      controls: [
        { c: 'send', label: 'שולחים הודעה', icon: 'arrow', primary: true, off: s => s.queued },
        { c: 'h', type: 'seg', label: 'כמה עולים בשביל?', icon: 'person', options: [{ v: 0, label: 'בצל' }, { v: 1, label: 'קצת' }, { v: 2, label: 'עוד' }, { v: 3, label: 'עד הפסגה' }], show: s => s.queued },
        { c: 'ack', label: 'מחכים לתשובה', icon: 'check', show: s => s.sent }
      ],
      prompt: S2.prompt,
      coach: 'c:send',
      say: S2,
      act(s, a, t) {
        if (a.c === 'send') { s.queued = true; return { toast: ['info', t.wait, 3000], prompt: t.climb, coach: 'c:h' }; }
        if (a.c === 'h') {
          s.h = a.v;
          if (a.v === 3) return { toast: ['info', t.far, 3200] };
          if (a.v === 1) return { toast: ['info', t.little, 2400] };
          if (a.v === 2 && s.queued && !s.sent) { s.sent = true; return { toast: ['info', t.sent, 3400], coach: 'c:ack' }; }
          return {};
        }
        if (a.c === 'ack') {
          if (s.h < 2) return { toast: ['info', t.miss.nosig] };
          s.acked = true; return { toast: ['hint', t.ack, 4400], play: 'find', done: true };
        }
      },
      hints: { send: 'לחצו ״שולחים הודעה״.', climb: 'בחרו ״עוד״. לא עד הפסגה.', ack: 'לחצו ״מחכים לתשובה״.' },
      hint(s) { const H = this.hints; return !s.queued ? [H.send, 'c:send'] : !s.sent || s.h !== 2 ? [H.climb, 'c:h'] : [H.ack, 'c:ack']; },
      conclusion: 'לשלוח זה עוד לא לדעת שהגיע.',
      rememberKey: 'ack',
      discovery: { id: 'ack', icon: 'check', text: 'רק תשובה בחזרה מראה שהעדכון התקבל.' },
      demo: [{ c: 'send' }, { toast: /מחכה בתור/, what: 'no signal, queued' }, { c: 'h', v: 3 }, { toast: /רחוק מדי/, what: 'too far from the children' }, { c: 'h', v: 2 }, { toast: /האם הגיעה/, what: 'sent is not received' }, { shot: '03a-sent' }, { c: 'ack' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה עושה קבוצה א׳?',
      goal: 'בלי קשר, מה עדיף?',
      scene: restScene, update: restUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'wait', label: 'מחכים בפינת המנוחה', result: 'קבוצה ב׳ תמצא אותם בטוח. אבל מחכים כמעט שעה.', effect: 'wait', icon: 'clock' },
        { id: 'move', label: 'עוברים לצל ליד החניון', result: 'נוח יותר. אבל קבוצה ב׳ תגיע למקום ריק.', effect: 'move', icon: 'arrow' }
      ],
      conclusion: 'שתי הקבוצות צריכות להיפגש, וגם לדעת על כל שינוי בתוכנית.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'שינוי בתוכנית עוזר רק אם כולם יודעים עליו.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, מידע לוקח זמן להגיע.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למרכז השליטה של רובוט רחוק…',
      story: 'רובוטים על הירח ועל מאדים מקבלים פקודות מכדור הארץ.',
      console: { kind: 'sim', play: 'field-rover', title: 'פקודה לרובוט',
        scene: roverScene, update: roverUpdate,
        init: { where: '', sending: false, arrived: false, drive: 0, tried: [] },
        controls: [
          { c: 'where', type: 'seg', label: 'איפה הרובוט?', icon: 'satellite', options: Object.entries(FAR).map(([v, [, label]]) => ({ v, label })) },
          { c: 'send', label: 'שולחים: עצור!', icon: 'x', primary: true, off: s => !s.where }
        ],
        prompt: S3.prompt, coach: 'c:where',
        say: S3,
        act(s, a, t) {
          if (a.c === 'where') {
            if (a.v === 'far' && !s.tried.length) return { toast: ['info', t.miss.first] };
            s.where = a.v; s.drive = 0; s.arrived = false; return { coach: 'c:send' };
          }
          if (a.c === 'send') {
            if (!s.where) return {};
            s.sending = true; s.arrived = false; s.drive = { moon: 20, near: 140, far: 230 }[s.where];
            return { silent: true, lock: true, after: [{ moon: 600, near: 1500, far: 2500 }[s.where], { c: '_arrive' }] };
          }
          if (a.c === '_arrive') {
            s.sending = false; s.arrived = true; if (!s.tried.includes(s.where)) s.tried.push(s.where);
            if (s.where === 'far') return { toast: ['hint', t.far, 4600], play: 'find', done: true };
            return { toast: ['info', t[s.where], 3000], coach: 'c:where' };
          }
        },
        hints: { where: 'בחרו מקום, ולחצו ״שולחים: עצור!״.', far: 'עכשיו בחרו ״מאדים, כשרחוק״ ושלחו.' },
        hint(s) { return s.tried.length ? [this.hints.far, 'c:where'] : [this.hints.where, 'c:where']; },
        demo: [{ c: 'where', v: 'moon' }, { c: 'send' }, { wait: 300 }, { shot: '05m-moon' }, { c: 'where', v: 'far' }, { c: 'send' }, { wait: 300 }, { toast: /22 דקות/, what: 'the command arrives too late' }] },
      where: 'כשהמרחק גדול, הפקודה מגיעה מאוחר מדי.',
      trueTag: 'זה קורה באמת',
      trueStory: 'אות מכדור הארץ למאדים עובר בין 3 ל־22 דקות, לפי המרחק. לכן שולחים לרובוט תוכנית מראש, ומחכים לתשובה שמראה מה עשה.',
      source: 'מקור: ESA, זמן העיכוב בין מאדים לכדור הארץ',
      promptBridge: 'מה דומה? געו בכל דבר מהפארק.',
      bridgeQ: 'הפארק והרובוט: אותה חידה',
      earthHead: 'בפארק', earthHeadIcon: 'search',
      spaceHead: 'במאדים',
      pairs: [
        { id: 'late', earth: 'הודעה שמחכה בתור', earthIcon: 'clock', space: 'פקודה שבדרך 22 דקות', spaceIcon: 'satellite', why: 'המידע מגיע אחרי שהמצב כבר השתנה.' },
        { id: 'reply', earth: 'תשובה מהמדריכה', earthIcon: 'check', space: 'תשובה מהרובוט', spaceIcon: 'gauge', why: 'רק תשובה מראה שהעדכון הגיע.' }
      ],
      sparkTitle: 'ומה בפארק?',
      spark: 'מה הקבוצות צריכות לסכם לפני שהן נפרדות?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, כשהקשר איטי, מתכננים מראש ומחכים לתשובה.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'שתי קבוצות צריכות לתאם מקום ושעה, בלי קליטה ובלי לדעת אם העדכון הגיע.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'למדריך, למדריכה ולשתי הקבוצות.' },
        { icon: 'search', label: 'מה מקשה?', text: 'אין קליטה, ולכל קבוצה חצי מהמידע.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'עדכון ברור, ותשובה שהוא התקבל.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: מה ההבדל בין ״נשלח״ ל״התקבל״?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

// מרחב חקר: קשר בין קבוצות בשטח. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/message-field.html (״קשר בין קבוצות בשטח״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · שתי מפות (לכל קבוצה חלק מהתמונה) · נשלח או התקבל (מחפשים קליטה בלי להתרחק) · מה חשוב? · שדר מהחלל (פקודה למאדים) · האתגר נחשף.
import { initTheme, mapScene, mapUpdate, SPOTS, hillScene, hillUpdate, restScene, restUpdate, roverScene, roverUpdate, FAR } from '../../art/message-field.js';
import { craftScene } from '../../space/art.js';

initTheme();

const grp = key => SPOTS[key][2] === 'א' ? 'a' : 'b';
const S1 = {
  rest: 'א׳: הגענו לפינת המנוחה ב־13:20.',
  shade: 'א׳: ליד החניון יש צל טוב יותר.',
  bridge: 'ב׳: הגשר רטוב! הולכים מסביב.',
  late: 'ב׳: נגיע לפינת המנוחה רק ב־14:30.',
  other: 'עכשיו המפה של ב׳.',
  guess: 'כל אחת מחליטה לבד. ייפגשו?',
  right: 'צדקתם!', wow: 'הפתעה!',
  alone: 'א׳ עברה לחניון. ב׳ הגיעה לפינה ריקה.',
  notes: 'איזה פתק חייב לעבור?',
  sentA: 'ב׳ יודעת: א׳ בחניון.',
  sentB: 'א׳ יודעת: ב׳ מאחרת.',
  met: 'נפגשים ליד החניון!',
  miss: { fog: 'את זה הקבוצה הזאת לא רואה.', rest: 'זה כבר קרה. מה ב׳ לא יודעת?', bridge: 'זה לא משנה איפה ומתי נפגשים.' }
};
const S2 = {
  wait: 'אין קליטה. ההודעה מחכה בתור.',
  sent: 'קליטה לרגע! נשלחה. אבל הגיעה?',
  far: 'רחוק מדי! הילדים לא בטווח ראייה.',
  climb: 'בחרו נקודה בשביל שבה יש קליטה, אך הילדים עדיין בטווח ראייה.',
  tryAgain: 'נסו נקודה אחרת: צריך קליטה, אבל גם לשמור על קשר עין עם הילדים.',
  sentNext: 'ההודעה נשלחה. לחצו ״מחכים לתשובה״ כדי לבדוק אם הגיעה.',
  sentAgain: 'יש שוב קליטה. אפשר לבדוק אם ההודעה הגיעה.',
  deliveredNext: 'ההודעה נמסרה. עכשיו ממתינים לתשובה שתאשר שקראו אותה.',
  little: 'עדיין אין קליטה.',
  delivered: 'נמסרה. אבל האם קראה?',
  ack: 'הפתעה! רק תשובה מראה שהבינו.',
  miss: { nosig: 'כאן אין קליטה. גם תשובה לא תגיע.' }
};
const S3 = {
  moon: 'בירח: שנייה. הרובוט נעצר מיד.',
  near: 'מאדים קרוב: 3 דקות. נעצר ליד הסלע.',
  far: 'הפתעה! 22 דקות. הרובוט כבר הגיע לסלע.',
  compare: 'השוו למקום אחר.',
  reply: 'שלב 2 — קבלת תמונה: מתי ישלח תמונה?',
  earth: 'התמונה הגיעה ישר. עכשיו יודעים מה קרה.',
  orb: 'הלוויין העביר תמונה. עכשיו יודעים מה קרה.',
  miss: { now: 'אין קשר: כדור הארץ שקע, ואין לוויין מעל.' }
};

export default {
  id: 'message-field',
  layout: 'ref',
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
      mission: 'המשימה: לגלות מה צריך לעבור בין הקבוצות.',
      cta: 'יוצאים לשביל'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'field-maps',
      title: 'לכל קבוצה חצי מפה',
      goal: 'מה כל קבוצה לא יודעת?',
      scene: mapScene, update: mapUpdate,
      init: { view: 'a', found: [], alone: false, noteA: '', noteB: '' },
      hits: Object.entries(SPOTS).map(([k, [x, y, g]]) => ({ k, area: [x - 70, y - 110, 140, 150], label: `פתק של ${g}׳`, show: s => !s.alone })),
      controls: [
        { c: 'view', type: 'seg', label: 'המפה של', icon: 'search', options: [{ v: 'a', label: 'קבוצה א׳' }, { v: 'b', label: 'קבוצה ב׳' }], show: s => !s.alone },
        { c: 'guess', type: 'seg', label: 'ייפגשו ב־14:00?', icon: 'question', options: [{ v: 'yes', label: 'כן' }, { v: 'no', label: 'לא' }], show: s => s.found.length === 4 && !s.alone },
        { c: 'noteA', type: 'seg', label: 'הפתק של א׳ לב׳', icon: 'arrow', options: [{ v: 'rest', label: 'הגענו ב־13:20' }, { v: 'shade', label: 'עוברים לחניון' }], show: s => s.alone, off: s => !!s.noteA },
        { c: 'noteB', type: 'seg', label: 'הפתק של ב׳ לא׳', icon: 'arrow', options: [{ v: 'bridge', label: 'הגשר רטוב' }, { v: 'late', label: 'נגיע ב־14:30' }], show: s => s.alone, off: s => !!s.noteB }
      ],
      readout: s => s.alone ? { icon: 'arrow', label: 'פתקים', value: `${!!s.noteA + !!s.noteB} מתוך 2` } : { icon: 'search', label: 'גילויים', value: `${s.found.length} מתוך 4` },
      prompt: 'געו בסימני ״?״ במפה של א׳.',
      say: S1,
      act(s, a, t) {
        if (a.c === 'view') { s.view = a.v; return {}; }
        if (a.c === 'guess') { s.alone = true; return { toast: ['hint', `${a.v === 'no' ? t.right : t.wow} ${t.alone}`, 4600], prompt: t.notes, play: 'oops' }; }
        if (a.c === 'noteA' || a.c === 'noteB') {
          const ok = a.c === 'noteA' ? 'shade' : 'late';
          if (a.v !== ok) return { toast: ['info', t.miss[a.v]] };
          s[a.c] = a.v;
          if (s.noteA && s.noteB) return { toast: ['good', t.met, 4200], done: true, play: 'find' };
          return { toast: ['info', a.c === 'noteA' ? t.sentA : t.sentB, 3000] };
        }
        if (!a.k) return {};
        if (grp(a.k) !== s.view) return { toast: ['info', t.miss.fog] };
        if (s.found.includes(a.k)) return { toast: ['info', t[a.k], 3000] };   // the note can be read again
        s.found.push(a.k);
        const left = Object.keys(SPOTS).find(x => grp(x) === s.view && !s.found.includes(x));
        if (s.found.length === 4) return { toast: ['info', t[a.k], 3000], prompt: t.guess };
        return { toast: ['info', t[a.k], 3000], prompt: left ? null : t.other };
      },
      hint(s) {
        const open = Object.keys(SPOTS).find(x => grp(x) === s.view && !s.found.includes(x));
        if (s.alone) return !s.noteA ? ['בחרו ״עוברים לחניון״.', 'c:noteA', 'מה קבוצה ב׳ לא רואה מהמקום שלה?'] : ['בחרו ״נגיע ב־14:30״.', 'c:noteB', 'מה קבוצה א׳ לא יודעת על ב׳?'];
        if (s.found.length === 4) return ['בחרו ״כן״ או ״לא״.', 'c:guess', 'מי יודע על השינוי של מי?'];
        return open ? ['געו בסימן ״?״ במפה.', `k:${open}`, 'מה הקבוצה רואה מהמקום שלה?'] : ['עברו למפה השנייה.', 'c:view', 'איזו מפה עוד לא בדקתם?'];
      },
      conclusion: 'לכל קבוצה יש מידע שהשנייה צריכה.',
      rememberKey: 'half',
      discovery: { id: 'half', icon: 'search', text: 'כל קבוצה רואה חלק. משתפים בשני הכיוונים.' },
      demo: [{ shot: '02s-mapA' }, { k: 'rest' }, { k: 'shade' }, { c: 'view', v: 'b' }, { k: 'bridge' }, { k: 'late' }, { shot: '02a-maps' }, { c: 'guess', v: 'no' }, { toast: /פינה ריקה/, what: 'each decided alone, nobody met' }, { shot: '02b-alone' }, { c: 'noteA', v: 'shade' }, { c: 'noteB', v: 'late' }, { toast: /נפגשים/, what: 'both notes sent, they meet' }],
      paths: [
        { name: 'fogged half', demo: [{ k: 'bridge' }, { toast: /לא רואה/ }] },
        { name: 'read a note again', demo: [{ k: 'rest' }, { wait: 300 }, { k: 'rest' }, { toast: /13:20/ }] },
        { name: 'guess they meet', demo: [{ k: 'rest' }, { k: 'shade' }, { c: 'view', v: 'b' }, { k: 'bridge' }, { k: 'late' }, { c: 'guess', v: 'yes' }, { toast: /הפתעה/ }] },
        { name: 'wrong notes', demo: [{ k: 'rest' }, { k: 'shade' }, { c: 'view', v: 'b' }, { k: 'bridge' }, { k: 'late' }, { c: 'guess', v: 'no' }, { c: 'noteA', v: 'rest' }, { toast: /כבר קרה/ }, { c: 'noteB', v: 'bridge' }, { toast: /לא משנה/ }] }
      ]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'field-ack',
      title: 'נשלח, או התקבל?',
      goal: 'איך יודעים שהעדכון הגיע?',
      scene: hillScene, update: hillUpdate,
      init: { h: 0, queued: false, sent: false, delivered: false, acked: false, reply: '״קיבלנו! נפגשים בחניון.״' },
      controls: [
        { c: 'send', label: 'שולחים הודעה', icon: 'arrow', primary: true, off: s => s.queued },
        { c: 'h', type: 'seg', label: 'כמה עולים בשביל?', icon: 'person', options: [{ v: 0, label: 'בצל' }, { v: 1, label: 'קצת' }, { v: 2, label: 'עוד' }, { v: 3, label: 'עד הפסגה' }], show: s => s.queued },
        { c: 'ack', label: 'מחכים לתשובה', icon: 'check', show: s => s.sent, off: s => s.delivered }
      ],
      prompt: 'שלחו עדכון למדריכה.',
      say: S2,
      act(s, a, t) {
        if (a.c === 'send') { s.queued = true; return { toast: ['info', t.wait, 3000], prompt: t.climb }; }
        if (a.c === 'h') {
          s.h = a.v;
          if (a.v === 3) return { toast: ['info', t.far, 3200], prompt: t.tryAgain };
          if (a.v === 1) return { toast: ['info', t.little, 2400], prompt: t.tryAgain };
          if (a.v === 2) { const first = !s.sent; s.sent = true; return { toast: ['info', first ? t.sent : t.sentAgain, first ? 3400 : 2600], prompt: t.sentNext, coach: 'c:ack' }; }
          return {};
        }
        if (a.c === 'ack') {
          if (s.h !== 2) return { toast: ['info', s.h === 3 ? t.far : t.miss.nosig] };
          s.delivered = true; return { toast: ['info', t.delivered, 2400], prompt: t.deliveredNext, lock: true, after: [1800, { c: '_reply' }] };
        }
        if (a.c === '_reply') { s.acked = true; return { toast: ['hint', t.ack, 4400], play: 'find', done: true }; }
      },
      hint(s) {
        return !s.queued ? ['לחצו ״שולחים הודעה״.', 'c:send', 'מה קורה להודעה כשאין קליטה?']
          : !s.sent || s.h !== 2 ? ['בחרו ״עוד״.', 'c:h', 'איפה יש קליטה, בלי לאבד את הילדים?']
            : ['לחצו ״מחכים לתשובה״.', 'c:ack', 'איך תדעו שהמדריכה קראה?'];
      },
      conclusion: 'נשלח עוד לא אומר שהגיע.',
      rememberKey: 'ack',
      discovery: { id: 'ack', icon: 'check', text: 'רק תשובה מראה שהעדכון התקבל.' },
      demo: [{ c: 'send' }, { toast: /מחכה בתור/, what: 'no signal, queued' }, { c: 'h', v: 2 }, { toast: /אבל הגיעה/, what: 'sent is not received' }, { shot: '03a-sent' }, { c: 'ack' }, { toast: /רק תשובה/, what: 'only the reply confirms' }],
      paths: [
        { name: 'summit: children out of sight', demo: [{ c: 'send' }, { c: 'h', v: 3 }, { toast: /רחוק מדי/ }] },
        { name: 'a little: still no signal', demo: [{ c: 'send' }, { c: 'h', v: 1 }, { toast: /עדיין אין קליטה/ }] },
        { name: 'wait for the reply in the shade', demo: [{ c: 'send' }, { c: 'h', v: 2 }, { c: 'h', v: 0 }, { c: 'ack' }, { toast: /אין קליטה/ }] }
      ]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה עושה קבוצה א׳?',
      goal: 'בלי קשר, מה עדיף?',
      scene: restScene, update: restUpdate,
      predict: { q: 'א׳ עוברת. מה תמצא ב׳ ב־14:30?', options: [{ v: 'all', label: 'את כולם' }, { v: 'none', label: 'מקום ריק', ok: true }], match: 'צדקתם!', miss: 'הפתעה!' },
      prompt: 'נסו את שתי האפשרויות.',
      think: 'מה קבוצה ב׳ יודעת בכל אפשרות?',
      options: [
        { id: 'wait', label: 'מחכים בפינת המנוחה', result: 'ב׳ תמצא אותם, אחרי 70 דקות המתנה.', effect: 'wait', icon: 'clock' },
        { id: 'move', label: 'עוברים לצל ליד החניון', result: 'נוח. אבל ב׳ תגיע למקום ריק.', effect: 'move', icon: 'arrow' }
      ],
      need: { q: 'מה א׳ באמת צריכה?', think: 'מה חסר בשתי התוצאות?', hint: 'בחרו מה שעוזר גם לזוז וגם להיפגש.', options: [
        { label: 'הכי הרבה צל', why: 'נוח, אבל ב׳ לא תמצא אותם.' },
        { label: 'לא לזוז אף פעם', why: 'בטוח, אבל מחכים שעה בשמש.' },
        { label: 'שכל שינוי יגיע לכולם', ok: true, why: 'כך אפשר לזוז ולהיפגש.' }
      ] },
      conclusion: 'משנים תוכנית? מעדכנים את כולם.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'שינוי עוזר רק כשכולם יודעים עליו.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, הקשר מתעכב.',
      scene: uid => craftScene(uid, 'shared/satellite', { label: 'לוויין במסלול סביב מאדים', w: 300, x: 420, y: 160, horizon: false, q: [[-90, 40], [90, 40]] }),
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לרובוט על מאדים…',
      story: 'רובוט על מאדים מקבל פקודות מכדור הארץ.',
      console: { kind: 'sim', play: 'field-rover', title: 'פקודה לרובוט',
        scene: roverScene, update: roverUpdate,
        init: { where: '', sending: false, arrived: false, tried: [], phase: 'cmd', when: '', replying: false, photo: false },
        controls: [
          { c: 'where', type: 'seg', label: 'איפה הרובוט?', icon: 'satellite', options: Object.entries(FAR).map(([v, [, label]]) => ({ v, label })), show: s => s.phase === 'cmd' },
          { c: 'send', label: 'שולחים: עצור!', icon: 'x', primary: true, off: s => !s.where, show: s => s.phase === 'cmd' },
          { c: 'when', type: 'seg', label: 'מתי הרובוט שולח תמונה?', icon: 'clock', options: [{ v: 'now', label: 'עכשיו' }, { v: 'earth', label: 'כשכדור הארץ בשמיים' }, { v: 'orb', label: 'כשלוויין עובר' }], show: s => s.phase === 'reply' }
        ],
        readout: s => s.tried.map(w => ({ icon: 'clock', label: FAR[w][1], value: FAR[w][2], tone: w === 'far' ? 'warn' : 'cool' })),
        prompt: 'הרובוט נוסע אל סלע. שלחו ״עצור!״.',
        say: S3,
        act(s, a, t) {
          if (a.c === 'where') { s.where = a.v; s.arrived = false; return {}; }
          if (a.c === 'send') {
            if (!s.where) return {};
            s.sending = true; s.arrived = false;
            return { silent: true, lock: true, after: [FAR[s.where][0], { c: '_arrive' }] };
          }
          if (a.c === '_arrive') {
            s.sending = false; s.arrived = true; if (!s.tried.includes(s.where)) s.tried.push(s.where);
            const toast = ['info', t[s.where], 3400];
            if (s.tried.length < 2) return { toast, prompt: t.compare };
            if (!s.tried.includes('far')) return { toast, prompt: t.compare };
            const last = s.where;
            s.phase = 'reply'; s.where = 'far';   // the answer is asked from the rover on Mars, far away
            return { toast: last === 'far' ? ['hint', t.far, 4200] : toast, prompt: t.reply };
          }
          if (a.c === 'when') {
            s.when = a.v;
            if (a.v === 'now') return { toast: ['info', t.miss.now] };
            s.replying = true;
            return { lock: true, after: [FAR[s.where][0] + 900, { c: '_photo' }] };
          }
          if (a.c === '_photo') { s.replying = false; s.photo = true; return { toast: ['hint', t[s.when], 4400], play: 'find', done: true }; }
        },
        hint(s) {
          if (s.phase === 'reply') return ['בחרו ״כשלוויין עובר״.', 'c:when', 'מתי יש לרובוט קשר?'];
          if (!s.tried.length) return ['בחרו מקום ולחצו ״שולחים: עצור!״.', 'c:where', 'כמה זמן לוקח לפקודה להגיע?'];
          return [s.tried.includes('far') ? 'בחרו מקום אחר ושלחו.' : 'בחרו ״מאדים, כשרחוק״ ושלחו.', 'c:where', 'לאן הפקודה תאחר יותר?'];
        },
        demo: [{ c: 'where', v: 'near' }, { c: 'send' }, { wait: 300 }, { c: 'where', v: 'far' }, { c: 'send' }, { toast: /22 דקות/, what: 'the command arrives too late' }, { shot: '05a-console' }, { c: 'when', v: 'orb' }, { toast: /עכשיו יודעים/, what: 'only the answer shows what happened' }],
        paths: [
          { name: 'moon first', demo: [{ c: 'where', v: 'moon' }, { c: 'send' }, { toast: /שנייה/ }, { shot: 'moon' }] },
          { name: 'reply now: no link', demo: [{ c: 'where', v: 'far' }, { c: 'send' }, { wait: 200 }, { c: 'where', v: 'moon' }, { c: 'send' }, { c: 'when', v: 'now' }, { toast: /אין קשר/ }, { shot: 'nolink' }] },
          { name: 'reply straight to Earth', demo: [{ c: 'where', v: 'far' }, { c: 'send' }, { wait: 200 }, { c: 'where', v: 'near' }, { c: 'send' }, { c: 'when', v: 'earth' }, { toast: /הגיעה ישר/ }] }
        ] },
      where: 'הקשר מתעכב, ולא תמיד יש קשר.',
      trueTag: 'זה קורה באמת',
      trueStory: 'אות למאדים עובר 3 עד 22 דקות. יש קשר ישיר, אבל רוב התמונות עוברות דרך לוויינים.',
      source: 'מקור: NASA ו־ESA',
      promptBridge: 'מה דומה? געו בדבר מהפארק.',
      bridgeQ: 'הפארק והרובוט: אותה חידה',
      earthHead: 'בפארק', earthHeadIcon: 'search',
      spaceHead: 'במאדים',
      pairs: [
        { id: 'signal', earth: 'רגע של קליטה בשביל', earthIcon: 'person', space: 'לוויין שעובר מעל הרובוט', spaceIcon: 'satellite', why: 'שולחים כשיש קשר.' },
        { id: 'reply', earth: 'תשובה מהמדריכה', earthIcon: 'check', space: 'תמונה מהרובוט', spaceIcon: 'search', why: 'רק תשובה מראה מה קרה.' }
      ],
      decoys: [{ space: 'הסלע מול הרובוט', spaceIcon: 'x', why: 'זו סכנה בדרך, לא בעיה של קשר.' }],
      sparkTitle: 'ומה בפארק?',
      spark: 'מה הקבוצות יסכמו לפני שהן נפרדות?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל: מתכננים מראש ומחכים לתשובה.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'שתי קבוצות צריכות לתאם מקום ושעה, בלי קליטה ובלי אישור.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'למדריך, למדריכה ולשתי הקבוצות.' },
        { icon: 'search', label: 'מה מקשה?', text: 'אין קליטה, ולכל קבוצה חצי מהמידע.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'עדכון ברור, ותשובה שהוא התקבל.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'איך הייתם עוזרים לקבוצות? גבשו רעיון משלכם.',
      ask: ['״נשלחה״ זה כמו ״נקראה״?', 'מה עושים כשהתוכנית משתנה?', 'איפה בטיול אין קליטה?'],
      hint: 'הסבירו לחבר: מה ההבדל בין ״נשלח״ ל״התקבל״?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

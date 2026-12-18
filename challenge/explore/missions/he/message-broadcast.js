// מרחב חקר: שידורי טלוויזיה. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/message-broadcast.html (״שידורי טלוויזיה״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · באולם ובסלון (איחור והקפאה, והעמדה לא יודעת) · הדרך של השידור (כל בית וחיבורו) · מה חשוב? · שדר מהחלל (ממסר ואין אות) · האתגר נחשף.
import { splitScene, splitUpdate, pathScene, pathUpdate, NODES, HOME, tvScene, tvUpdate, relayScene, relayUpdate, SPOTS } from '../../art/message-broadcast.js';
import { stationScene } from '../../space/art.js';

const step = v => v < 1 ? 0 : v < 3 ? 1 : 2;   // where Noa stands at second v of the scene
const S1 = {
  calm: 'גם בלי עומס, בבית נועה זזה אחרי.',
  busy: 'בבית התמונה קפאה! ובעמדה? הכול תקין.',
  next: 'עכשיו ״הרבה טלפונים״, ושוב מתחילים.',
  ask: 'מה ראתה העמדה באולם?',
  other: 'עכשיו ״מעט טלפונים״.',
  ok: 'נכון. העמדה רואה רק את האולם.',
  miss: { same: 'כבר ניסיתם כך. שנו את העומס.', saw: 'הביטו במסך הקטן של העמדה.' }
};
const S2 = {
  cam: 'המצלמה מצלמת. תקין.',
  wifi: 'הרשת עמוסה. השידור יוצא לאט.',
  gran: '״התמונה שוב נתקעה!״ החיבור שלהם חלש.',
  aunt: '״אצלנו הכול זורם.״ החיבור שלה חזק.',
  more: 'בדקו עוד נקודה בדרך.',
  why: 'למה אצל הדודה זורם, ואצל סבא וסבתא נתקע?',
  right: 'נכון. בכל בית חיבור אחר.',
  miss: { again: 'את הנקודה הזאת כבר בדקתם.', cam: 'המצלמה תקינה. בדקתם אותה.' }
};
const S3 = {
  prompt: 'האם השידור מהתחנה יהיה רציף?',
  move: 'הזיזו את התחנה וצפו במסך.',
  lost: 'אין אות! אף ממסר לא רואה אותה.',
  where: 'איפה זה ייקטע בסיבוב הבא?',
  right: 'נכון. כאן אין ממסר.',
  miss: { spot: 'כאן יש ממסר. חפשו מקום אחר.' }
};

export default {
  id: 'message-broadcast',
  layout: 'ref',
  domain: 'message',
  domainName: 'תקשורת מרחוק',
  title: 'שידורי טלוויזיה',
  article: 'message-broadcast.html',
  domainHub: 'challenge-message.html',
  sourceUrl: 'https://www.space.gov.il/inspiration/220',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/message-broadcast/scene.webp', imageSmall: 'assets/message-broadcast/scene-640.webp',
      from: 'שדר מהאולם',
      quote: '״אצל סבא וסבתא התמונה קפאה!״',
      lines: ['ההצגה משודרת בשידור חי לבתים.', 'באולם הכול נמשך. בבית חלק נתקע.'],
      mission: 'המשימה שלכם: לגלות מה רואים בבית, ולמה באולם לא יודעים.',
      cta: 'נכנסים לעמדת השידור'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'broadcast-split',
      title: 'באולם ובסלון',
      goal: 'מה רואים בבית כשנועה מתחילה?',
      scene: splitScene, update: splitUpdate,
      predict: { q: 'נועה מתחילה באולם. מתי תתחיל בטלוויזיה?', options: [
        { v: 'same', label: 'באותו רגע' }, { v: 'later', label: 'קצת אחרי', ok: true }, { v: 'unknown', label: 'אי אפשר לדעת' }
      ], match: 'צדקתם!', miss: 'השעונים הראו אחרת.' },
      init: { load: 0, t: 0, hallStep: 0, homeStep: 0, frozen: false, runs: [], saw: false },
      controls: [
        { c: 'load', type: 'seg', label: 'עומס ברשת של בית הספר', icon: 'bolt', options: [{ v: 0, label: 'מעט טלפונים' }, { v: 1, label: 'הרבה טלפונים' }], show: s => s.runs.length < 2 },
        { c: 'go', label: '3, 2, 1, מתחילים!', icon: 'spark', primary: true, show: s => s.runs.length < 2 },
        { c: 'saw', type: 'seg', label: 'מה ראתה העמדה באולם?', icon: 'search', options: [{ v: 'ok', label: 'הכול תקין' }, { v: 'frozen', label: 'שהתמונה קפאה' }], show: s => s.runs.includes(1) && !s.saw }
      ],
      readout: s => [
        { icon: 'clock', label: 'נועה זזה באולם', value: s.hallStep ? '0:01' : '—', tone: s.hallStep ? 'cool' : 'dim' },
        { icon: 'clock', label: 'נועה זזה בבית', value: s.frozen ? 'התמונה קפאה' : s.homeStep ? '0:04' : '—', tone: s.frozen ? 'warn' : s.homeStep ? 'cool' : 'dim' }
      ],
      prompt: 'התחילו, וצפו בשני השעונים.',
      coach: 'c:go',
      say: S1,
      act(s, a, t) {
        if (a.c === 'load') { s.load = a.v; return { coach: s.runs.includes(a.v) ? null : 'c:go' }; }
        if (a.c === 'go') {
          if (s.runs.includes(s.load)) return { toast: ['info', t.miss.same] };
          Object.assign(s, { t: 0, hallStep: 0, homeStep: 0, frozen: false });
          return { silent: true, lock: true, after: [500, { c: '_t', v: 1 }] };
        }
        if (a.c === '_t') {
          s.t = a.v; s.hallStep = step(a.v);
          if (s.load) s.frozen = a.v >= 2; else s.homeStep = step(a.v - 3);
          return { silent: true, lock: true, after: a.v < 5 ? [850, { c: '_t', v: a.v + 1 }] : [500, { c: '_end' }] };
        }
        if (a.c === '_end') {
          s.runs.push(s.load);
          if (!s.load) return s.saw ? { toast: ['hint', t.calm, 3600], play: 'find', done: true }
            : { toast: ['hint', t.calm, 3600], play: 'find', prompt: s.runs.length < 2 ? t.next : t.ask, coach: s.runs.length < 2 ? 'c:load' : 'c:saw' };
          return { toast: ['hint', t.busy, 4200], play: 'oops', prompt: t.ask, coach: 'c:saw' };
        }
        if (a.c === 'saw') {
          if (a.v !== 'ok') return { toast: ['info', t.miss.saw] };
          s.saw = true;
          return s.runs.includes(0) ? { toast: ['good', t.ok], play: 'find', done: true } : { toast: ['good', t.ok], prompt: t.other, coach: 'c:load' };
        }
      },
      hint(s) {
        if (s.runs.includes(1) && !s.saw) return ['בחרו מה ראתה העמדה.', 'c:saw', 'מה מופיע על המסך הקטן ליד המצלמה?'];
        return s.runs.includes(s.load) ? ['בחרו עומס אחר.', 'c:load', 'מה עוד לא ניסיתם?'] : ['לחצו ״מתחילים״, וצפו בשעון של הבית.', 'c:go', 'הסתכלו על שני השעונים. האם הם מראים אותו דבר?'];
      },
      concludeAfter: 3000,   // the key result stays readable before the conclusion and discovery replace it
      conclusion: 'בבית רואים באיחור, ולפעמים התמונה נתקעת. והעמדה באולם לא יודעת.',
      rememberKey: 'home',
      discovery: { id: 'home', icon: 'person', text: 'מה שיוצא מהאולם לא תמיד מגיע הביתה.' },
      demo: [{ c: 'predict', v: 'later' }, { c: 'go' }, { toast: /נועה זזה אחרי/, what: 'home sees a moment late' }, { c: 'load', v: 1 }, { c: 'go' }, { toast: /קפאה/, what: 'frozen at home, fine in the hall' }, { shot: '02a-frozen' }, { c: 'saw', v: 'ok' }],
      paths: [
        { name: 'same run twice', demo: [{ c: 'go' }, { c: 'go' }, { toast: /כבר ניסיתם/ }] },
        { name: 'the desk saw a frozen picture', demo: [{ c: 'load', v: 1 }, { c: 'go' }, { c: 'saw', v: 'frozen' }, { toast: /במסך הקטן/ }] }
      ]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'broadcast-path',
      title: 'הדרך של השידור',
      goal: 'איפה השידור נתקע?',
      scene: pathScene, update: pathUpdate,
      predict: { q: 'איפה לדעתכם התקלה?', options: [{ v: 'hall', label: 'באולם' }, { v: 'way', label: 'בדרך' }, { v: 'home', label: 'בבית' }] },
      init: { checked: {}, why: false },
      hits: [
        ...['cam', 'wifi'].map(k => { const [x, y, name] = NODES[k]; return { k, area: [x - 70, y - 70, 140, 175], label: `לבדוק: ${name}` }; }),
        ...['gran', 'aunt'].map(k => ({ k, area: HOME[k], label: `מתקשרים: ${NODES[k][2]}` }))
      ],
      controls: [{ c: 'why', type: 'seg', label: 'למה אצל הדודה זורם?', icon: 'question', options: [{ v: 'home', label: 'החיבור בבית שונה' }, { v: 'cam', label: 'המצלמה התקלקלה' }], show: s => Object.keys(s.checked).length === 4 }],
      readout: s => ({ icon: 'search', label: 'נבדקו', value: `${Object.keys(s.checked).length} מתוך 4` }),
      prompt: 'בדקו בעמדה, והתקשרו לבתים.',
      coach: 'k:cam',
      say: S2,
      act(s, a, t) {
        if (a.c === 'why') {
          if (a.v !== 'home') return { toast: ['info', t.miss.cam] };
          return { toast: ['good', t.right, 3600], play: 'find', done: true };
        }
        if (!a.k) return {};
        if (s.checked[a.k]) return { toast: ['info', t.miss.again] };
        s.checked[a.k] = a.k === 'wifi' ? 'busy' : 'ok';
        if (Object.keys(s.checked).length === 4) return { toast: [a.k === 'gran' ? 'hint' : 'info', t[a.k], 3200], prompt: t.why, coach: 'c:why' };
        return { toast: [a.k === 'gran' ? 'hint' : 'info', t[a.k], 3000], prompt: t.more, coach: `k:${['cam', 'wifi', 'gran', 'aunt'].find(x => !s.checked[x])}` };
      },
      hint(s) {
        if (Object.keys(s.checked).length === 4) return ['בחרו ״החיבור בבית שונה״.', 'c:why', 'מה שונה בין שני הבתים?'];
        return ['התקשרו לבית שעוד לא בדקתם.', `k:${['gran', 'aunt', 'cam', 'wifi'].find(x => !s.checked[x])}`, 'מה העמדה יכולה לראות, ומה לא?'];
      },
      conclusion: 'כשהרשת עמוסה, בית עם חיבור חלש נתקע ראשון. ומהאולם לא רואים את הבתים.',
      rememberKey: 'path',
      discovery: { id: 'path', icon: 'search', text: 'כל בית רואה אחרת, ומהאולם לא רואים.' },
      demo: [{ c: 'predict', v: 'way' }, { k: 'cam' }, { k: 'wifi' }, { k: 'gran' }, { shot: '03a-gran' }, { k: 'aunt' }, { c: 'why', v: 'home' }, { toast: /חיבור אחר/, what: 'every home has its own connection' }],
      paths: [
        { name: 'same point twice', demo: [{ k: 'cam' }, { k: 'cam' }, { toast: /כבר בדקתם/ }] },
        { name: 'blame the camera', demo: [{ k: 'cam' }, { k: 'wifi' }, { k: 'gran' }, { k: 'aunt' }, { c: 'why', v: 'cam' }, { toast: /המצלמה תקינה/ }] }
      ]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה עדיף לסבא וסבתא?',
      goal: 'כשהחיבור חלש, מה חשוב יותר?',
      scene: tvScene, update: tvUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'sharp', label: 'תמונה חדה', result: 'חדה, אבל נתקעת. מפספסים את נועה.', effect: 'sharp', icon: 'search' },
        { id: 'blur', label: 'תמונה שזורמת', result: 'זורמת, אבל קשה לזהות מי על הבמה.', effect: 'blur', icon: 'replay' }
      ],
      think: 'מה חסר בכל אחת מהאפשרויות?',
      need: { q: 'מה סבא וסבתא באמת צריכים?', think: 'הסתכלו על שתי התוצאות. מה חסר בשתיהן?', hint: 'בחרו את מה שמתאים לשני המקרים.', options: [
        { label: 'תמונה הכי חדה', why: 'חדה, אבל נתקעת, ואת נועה מפספסים.' },
        { label: 'שהתמונה רק תזוז', why: 'רציף, אבל אי אפשר לזהות את נועה.' },
        { label: 'לראות את נועה ברגע שלה, ולזהות אותה', ok: true, why: 'כך רואים את הרגע, ומזהים.' }
      ] },
      conclusion: 'רצף לבד או חדות לבד לא מספיקים.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'בשידור חי צריך גם רצף וגם תמונה ברורה.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'משדרים חי מהחלל.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לשידור מתחנת החלל…',
      story: 'האם הווידאו מתחנת החלל תמיד מגיע?',
      console: { kind: 'sim', play: 'broadcast-relay', title: 'מסלול התחנה',
        scene: relayScene, update: relayUpdate,
        init: { guess: '', turns: 0, lost: false, where: false },
        hits: SPOTS.map((area, i) => ({ k: `spot${i}`, area, label: `מקום ${i + 1} במסלול`, show: s => s.lost && !s.where })),
        controls: [
          { c: 'guess', type: 'seg', label: 'האם השידור יהיה רציף?', icon: 'question', options: [{ v: 'yes', label: 'כן, כל הזמן' }, { v: 'gaps', label: 'יהיו הפסקות' }], show: s => !s.guess },
          { c: 'turn', label: 'עוד רבע סיבוב', icon: 'replay', primary: true, show: s => !!s.guess && !s.where }
        ],
        readout: s => { const p = s.turns % 4; return s.guess ? { icon: 'satellite', label: 'אות מהתחנה', value: p === 2 ? 'אין אות' : `יש, דרך ${p === 1 ? 'ממסר ב׳' : 'ממסר א׳'}`, tone: p === 2 ? 'warn' : 'good' } : null; },
        prompt: S3.prompt, coach: 'c:guess',
        say: S3,
        act(s, a, t) {
          if (a.c === 'guess') { s.guess = a.v; return { prompt: t.move, coach: 'c:turn' }; }
          if (a.c === 'turn') {
            s.turns++;
            if (s.turns % 4 !== 2) return {};
            if (s.lost) return { toast: ['info', t.lost, 2400] };
            s.lost = true;
            return { toast: ['hint', t.lost, 4000], play: 'oops', prompt: t.where };
          }
          if (a.k) {
            if (a.k !== 'spot2') return { toast: ['info', t.miss.spot] };
            s.where = true;
            return { toast: ['good', t.right, 3600], play: 'find', done: true };
          }
        },
        hint(s) {
          if (!s.guess) return ['בחרו מה נראה לכם.', 'c:guess', 'מה צריך כדי שהשידור יגיע לכדור הארץ?'];
          if (!s.lost) return ['לחצו ״עוד רבע סיבוב״, וצפו במסך.', 'c:turn', 'איזה חלק במסלול אף ממסר לא מכסה?'];
          return ['געו במקום שבו המסך האפיר.', 'k:spot2', 'איפה במסלול אין ממסר?'];
        },
        demo: [{ c: 'guess', v: 'gaps' }, { c: 'turn' }, { c: 'turn' }, { toast: /אין אות/, what: 'no relay sees the station' }, { shot: '05a-console' }, { k: 'spot2' }, { toast: /כאן אין ממסר/, what: 'the gap is in the same place' }],
        paths: [{ name: 'a place a relay covers', demo: [{ c: 'guess', v: 'yes' }, { c: 'turn' }, { c: 'turn' }, { k: 'spot0' }, { toast: /חפשו מקום אחר/ }] }] },
      where: 'כשאין ממסר בדרך, השידור נקטע. בבקרה יודעים איפה זה יקרה.',
      trueTag: 'זה קורה באמת',
      trueStory: 'וידאו מהתחנה עובר דרך לווייני ממסר של נאס״א. כשאין ממסר, השידור נקטע לזמן קצר.',
      source: 'מקור: NASA, לווייני הממסר TDRS',
      promptBridge: 'מה דומה? געו בכל דבר.',
      bridgeQ: 'ההצגה והתחנה: אותה חידה',
      earthHead: 'בשידור', earthHeadIcon: 'search',
      spaceHead: 'בתחנה',
      pairs: [
        { id: 'nosig', earth: 'סבא וסבתא בלי תמונה', earthIcon: 'person', space: 'מסך אפור בלי אות', spaceIcon: 'satellite', why: 'הצופה רואה רק מה שמגיע.' },
        { id: 'know', earth: 'העמדה לא רואה את הבתים', earthIcon: 'search', space: 'הבקרה יודעת איפה התחנה', spaceIcon: 'gauge', why: 'עוקבים אחרי דרך האות.' }
      ],
      decoys: [{ space: 'אסטרונאוט שמדבר לאט', spaceIcon: 'person', why: 'זה לא קשור לדרך של האות.' }],
      sparkTitle: 'ומה עם נועה?',
      spark: 'מה עוד תרצו לברר?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם מהחלל, שידור מגיע רק בדרך פתוחה.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'משפחות מפספסות קטעים מהשידור, והאולם לא יודע מה מגיע אליהן.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לסבא וסבתא ולצוות השידור.' },
        { icon: 'search', label: 'מה מקשה?', text: 'עומס ברשת, ובכל בית חיבור אחר.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'לראות ברצף ובבירור, בלי לפספס.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'מה הייתם רוצים לדעת על הסלון של סבא וסבתא?',
      ask: ['האם בכל בית רואים באותו איחור?', 'מה קורה לשידור כשכל הקהל מצלם?', 'איך מרגישים כשהתמונה נתקעת ברגע החשוב?'],
      hint: 'הסבירו לחבר: למה בעמדת השידור הכול נראה תקין?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

// מרחב חקר: שידורי טלוויזיה. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/message-broadcast.html (״שידורי טלוויזיה״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · באולם ובסלון (עיכוב והקפאה, והעמדה לא יודעת) · הדרך של השידור (כל בית אחרת) · מה חשוב? · שדר מהחלל (לוויין ממסר) · האתגר נחשף.
import { splitScene, splitUpdate, pathScene, pathUpdate, NODES, tvScene, tvUpdate, relayScene, relayUpdate } from '../../art/message-broadcast.js';
import { stationScene } from '../../space/art.js';

const S1 = {
  calm: 'הפתעה! גם בלי עומס, בבית רואים כל רגע קצת אחרי האולם.',
  busy: 'נועה התחילה את הקטע שלה, ובבית התמונה קפאה! ובעמדת השידור? הכול נראה תקין.',
  lag: 'בבית: קצת אחרי',
  frozen: 'בבית: התמונה קפאה',
  next: 'עכשיו הוסיפו עומס ברשת והתחילו שוב.',
  miss: { same: 'כבר ניסיתם כך. שנו את העומס.' }
};
const S2 = {
  prompt: 'בדקו כל נקודה בדרך מהאולם לבתים.',
  cam: 'המצלמה מצלמת. תקין.',
  wifi: 'רשת בית הספר עמוסה. השידור יוצא, אבל לאט יותר.',
  net: 'השידור עובר באינטרנט. תקין.',
  gran: 'אצל סבא וסבתא החיבור חלש, והתמונה נתקעת.',
  aunt: 'אצל הדודה החיבור חזק, והכול זורם.',
  both: 'הפתעה! בכל בית זה נראה אחרת.',
  more: 'בדקו נקודה נוספת.',
  miss: { again: 'את הנקודה הזאת כבר בדקתם.' }
};
const S3 = {
  prompt: 'ערוץ טלוויזיה משדר מאולפן. איך האות מגיע לבית בעיר רחוקה?',
  ground: 'כדור הארץ עגול. בקו ישר, האות לא מגיע רחוק.',
  sat: 'הפתעה! האות עלה ללוויין גבוה וירד לבית. הדרך ארוכה, אז הוא מגיע באיחור קטן.',
  miss: { first: 'קודם נסו בקו ישר.' }
};

export default {
  id: 'message-broadcast',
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
      init: { load: 0, hallT: 0, homeT: 0, frozen: false, lagText: '', runs: [] },
      controls: [
        { c: 'load', type: 'seg', label: 'עומס ברשת של בית הספר', icon: 'bolt', options: [{ v: 0, label: 'מעט טלפונים' }, { v: 1, label: 'הרבה טלפונים' }] },
        { c: 'go', label: 'מתחילה המערכה', icon: 'spark', primary: true }
      ],
      prompt: 'התחילו את המערכה, וצפו בשני הצדדים.',
      coach: 'c:go',
      say: S1,
      act(s, a, t) {
        if (a.c === 'load') { s.load = a.v; return { coach: s.runs.includes(a.v) ? null : 'c:go' }; }
        if (a.c === 'go') {
          if (s.runs.includes(s.load)) return { toast: ['info', t.miss.same] };
          Object.assign(s, { hallT: 0, homeT: 0, frozen: false, lagText: '' });
          return { silent: true, lock: true, after: [200, { c: '_t', v: 1 }] };
        }
        if (a.c === '_t') {
          s.hallT = a.v;
          if (s.load) { s.frozen = true; s.lagText = t.frozen; }
          else { s.homeT = a.v - 1; s.lagText = t.lag; }
          if (a.v < 2) return { silent: true, lock: true, after: [1300, { c: '_t', v: 2 }] };
          return { silent: true, lock: true, after: [1100, { c: '_end' }] };
        }
        if (a.c === '_end') {
          if (!s.load) s.homeT = 2;
          s.runs.push(s.load);
          const done = s.runs.length === 2;
          return { toast: ['hint', s.load ? t.busy : t.calm, s.load ? 4800 : 3400], play: 'find', prompt: done ? null : t.next, coach: done ? null : 'c:load', done };
        }
      },
      hints: { go: 'לחצו ״מתחילה המערכה״.', load: 'בחרו עומס אחר.' },
      hint(s) { return s.runs.includes(s.load) ? [this.hints.load, 'c:load'] : [this.hints.go, 'c:go']; },
      concludeAfter: 4200,   // the key result stays readable before the conclusion and discovery replace it
      conclusion: 'בבית רואים באיחור, ולפעמים התמונה נתקעת. והעמדה באולם לא יודעת.',
      rememberKey: 'home',
      discovery: { id: 'home', icon: 'person', text: 'מה שיוצא מהאולם אינו בהכרח מה שמגיע לבית.' },
      demo: [{ c: 'go' }, { toast: /קצת אחרי/, what: 'home sees a moment late' }, { c: 'go' }, { toast: /כבר ניסיתם/, what: 'same run twice' }, { c: 'load', v: 1 }, { c: 'go' }, { toast: /קפאה/, what: 'frozen at home, fine in the hall' }, { shot: '02a-frozen' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'broadcast-path',
      title: 'הדרך של השידור',
      goal: 'איפה בדרך השידור נתקע?',
      scene: pathScene, update: pathUpdate,
      init: { checked: {} },
      hits: Object.entries(NODES).map(([k, [x, y, name]]) => ({ k, area: [x - 60, y - 60, 120, 130], label: `לבדוק: ${name}` })),
      readout: s => ({ icon: 'search', label: 'נבדקו', value: `${Object.keys(s.checked).length} מתוך 5` }),   // the act ends once all 5 are checked
      prompt: S2.prompt,
      coach: 'k:cam',
      say: S2,
      act(s, a, t) {
        if (!a.k) return {};
        if (s.checked[a.k]) return { toast: ['info', t.miss.again] };
        s.checked[a.k] = { gran: 'bad', wifi: 'busy' }[a.k] || 'ok';
        const done = Object.keys(s.checked).length === 5;
        if (done) return { toast: ['hint', t.both, 4600], play: 'find', done };
        return { toast: [a.k === 'gran' ? 'hint' : 'info', t[a.k], 2800], prompt: t.more, coach: `k:${['cam', 'wifi', 'net', 'gran', 'aunt'].find(x => !s.checked[x])}` };
      },
      hints: { check: 'געו בנקודה שעוד לא בדקתם.' },
      hint(s) { return [this.hints.check, `k:${['cam', 'gran', 'aunt', 'wifi', 'net'].find(x => !s.checked[x])}`]; },
      conclusion: 'כשהרשת עמוסה, בית עם חיבור חלש נתקע ראשון. מהאולם אי אפשר לדעת: צריך לבדוק אצל הצופים עצמם.',
      rememberKey: 'path',
      discovery: { id: 'path', icon: 'search', text: 'אותו שידור נראה אחרת בכל בית, ומהאולם לא רואים את זה.' },
      demo: [{ k: 'cam' }, { k: 'cam' }, { toast: /כבר בדקתם/, what: 'same point twice' }, { k: 'wifi' }, { k: 'gran' }, { shot: '03a-gran' }, { k: 'aunt' }, { k: 'net' }, { toast: /בכל בית/, what: 'every home is different' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה עדיף לסבא וסבתא?',
      goal: 'כשהחיבור חלש, מה חשוב יותר?',
      scene: tvScene, update: tvUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'sharp', label: 'תמונה חדה', result: 'רואים כל פרט. אבל התמונה נתקעת, ומפספסים את נועה.', effect: 'sharp', icon: 'search' },
        { id: 'blur', label: 'תמונה שזורמת', result: 'לא מפספסים אף רגע. אבל קשה לראות מי מדבר.', effect: 'blur', icon: 'replay' }
      ],
      conclusion: 'הצופים רוצים לראות מי על הבמה, וגם לא לפספס את הרגע החשוב.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'בשידור חי צריך גם רצף וגם תמונה ברורה.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'יש ערוצי טלוויזיה שעוברים דרך לוויין.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים ללוויין תקשורת…',
      story: 'ההצגה של נועה עוברת באינטרנט. אבל ערוצי טלוויזיה רבים עוברים דרך לוויין.',
      console: { kind: 'sim', play: 'broadcast-relay', title: 'הדרך של האות',
        scene: relayScene, update: relayUpdate,
        init: { route: '', tried: [] },
        controls: [{ c: 'route', type: 'seg', label: 'איך שולחים?', icon: 'arrow', options: [{ v: 'ground', label: 'בקו ישר' }, { v: 'sat', label: 'דרך הלוויין' }] }],
        prompt: S3.prompt, coach: 'c:route',
        say: S3,
        act(s, a, t) {
          if (a.c !== 'route') return {};
          if (a.v === 'sat' && !s.tried.includes('ground')) return { toast: ['info', t.miss.first] };
          s.route = a.v; if (!s.tried.includes(a.v)) s.tried.push(a.v);
          return a.v === 'sat' ? { toast: ['hint', t.sat, 4600], done: true, play: 'find' } : { toast: ['info', t.ground], coach: 'c:route' };
        },
        hints: { ground: 'בחרו ״בקו ישר״.', sat: 'בחרו ״דרך הלוויין״.' },
        hint(s) { return s.tried.includes('ground') ? [this.hints.sat, 'c:route'] : [this.hints.ground, 'c:route']; },
        demo: [{ c: 'route', v: 'sat' }, { toast: /קודם/, what: 'try the straight line first' }, { c: 'route', v: 'ground' }, { c: 'route', v: 'sat' }, { toast: /באיחור קטן/, what: 'the relay works, a little late' }] },
      where: 'בערוץ לווייני, האות עולה ללוויין ויורד לבית. הדרך ארוכה.',
      trueTag: 'זה קורה באמת',
      trueStory: 'רוב לווייני השידור נמצאים בגובה של כ־36,000 קילומטר. אות שעולה אליהם ויורד חזרה עובר בערך רבע שנייה. לכן בשידור דרך לוויין יש תמיד איחור קטן.',
      source: 'מקור: סוכנות החלל הישראלית, לווייני תקשורת',
      promptBridge: 'מה דומה? געו בכל דבר מהאולם.',
      bridgeQ: 'ההצגה והלוויין: אותה חידה',
      earthHead: 'בשידור', earthHeadIcon: 'search',
      spaceHead: 'בלוויין',
      pairs: [
        { id: 'late', earth: 'בבית רואים קצת אחרי', earthIcon: 'clock', space: 'רבע שנייה בדרך', spaceIcon: 'satellite', why: 'כל דרך ארוכה מוסיפה איחור.' },
        { id: 'between', earth: 'הדרך מהאולם לבית', earthIcon: 'arrow', space: 'הדרך מהאולפן ללוויין ולבית', spaceIcon: 'gauge', why: 'מה שקורה בדרך משפיע על מה שמגיע.' }
      ],
      sparkTitle: 'ומה עם נועה?',
      spark: 'מה הייתם רוצים לדעת על מה שקורה בבתים בזמן השידור?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בערוץ לווייני, האות עובר דרך ארוכה ומגיע באיחור.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'משפחות בבית מפספסות קטעים מהשידור החי, והצוות באולם לא יודע מה מגיע אליהן.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לסבא וסבתא, לנועה ולצוות השידור.' },
        { icon: 'search', label: 'מה מקשה?', text: 'עומס ברשת, ובכל בית תנאים אחרים.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'לראות ברצף ובבירור, בלי לפספס.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה בעמדת השידור הכול נראה תקין?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

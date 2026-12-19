// מרחב חקר: קן ציפורים. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/observe-nest.html (״קן ציפורים״).
// מסלול: משימה · מה זז בין הענפים (לא כל תנועה היא ציפור) · הגדלה (יותר הגדלה אינה יותר מידע) ·
// שתי נקודות תצפית (״לא ראיתי״ אינו ״לא הייתה״) · חלונות זמן (מתי וכמה זמן צופים) · מצלמה במסלול · מה באמת יודעים.
// הילדים נשארים תמיד בנקודת התצפית המותרת; אין התקרבות לקן, אין ציוד על הקן ואין משיכת ציפורים.
import { initTheme, MOVERS, yardScene, yardUpdate, zoomScene, zoomUpdate, sightScene, sightUpdate, SPOTS, dayScene, dayUpdate, WINDOWS, countIn, orbitScene, orbitUpdate } from '../../art/observe-nest.js';
import { craftScene } from '../../space/art.js';

initTheme();

const S1 = {
  leafA: 'עלה שמתנדנד ברוח.',
  leafB: 'גם זה עלה.',
  bird: 'ציפור על הענף. היא לא בתוך הקן.',
  again: 'את זה כבר בדקתם.',
  calm: 'בלי רוח העלים נחים. הציפור עדיין זזה!'
};
const S2 = {
  z1: 'רואים את כל הצמרת: קן, ענפים וציפור.',
  z3: 'הקן גדול יותר. הציפור יצאה מהתמונה.',
  z8: 'רק הקן והעלים שלפניו.',
  hid: 'גם בהגדלה, העלים מסתירים את הקן.',
  first: 'הגדילו עד ×8 קודם.'
};
const S3 = {
  a: 'הציפור נעלמה מאחורי העלים. האם עזבה?',
  b: 'מכאן רואים: הציפור יושבת ליד הקן.',
  more: 'עכשיו צפו מהנקודה השנייה.'
};
const S4 = {
  morning: '10 דקות בבוקר: ביקור אחד.',
  noon: '10 דקות בצהריים: אף ביקור.',
  after: 'שעה שלמה: 3 ביקורים.',
  cam: 'במשך היום: 10 ביקורים. רובם כשאיש לא צפה.',
  more: 'בחרו זמן אחר.'
};
const S5 = {
  wide: 'אזור רחב: שדות, נהר וכפר.',
  narrow: 'התמונה מתקרבת, אבל אין פרטים חדשים. עץ אחד כבר מחוץ לשדה הראייה.',
  pass: 'מעבר אחר, יום אחר: ענן מסתיר חלק מהשטח.'
};

export default {
  id: 'observe-nest',
  layout: 'ref',
  stageNames: ['המשימה', 'הגדלה', 'שתי תצפיות', 'זמן תצפית', 'שדר מהחלל', 'האתגר נחשף'],
  domain: 'observe',
  domainName: 'צילום מרחוק',
  title: 'קן ציפורים',
  article: 'observe-nest.html',
  domainHub: 'challenge-observe.html',
  sourceUrl: 'https://landsat.gsfc.nasa.gov/',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: '../../images/challenges/observe/nest.png',
      from: 'שדר מחוג הטבע',
      quote: '״הנה! היא חזרה!״',
      lines: ['עומר ראה תנועה ליד הקן.', 'אבל מה הוא באמת ראה?'],
      mission: 'גלו: מה אפשר לדעת מרחוק?',
      cta: 'יוצאים לתצפית'
    } }, { mechanic: 'sim', config: {
      play: 'on-yard',
      title: 'מה זז בין הענפים?',
      goal: 'כל תנועה היא ציפור?',
      scene: yardScene, update: yardUpdate,
      init: { seen: [], calm: false },
      hits: MOVERS,
      controls: [{ c: 'calm', label: 'מחכים לרגע בלי רוח', icon: 'clock', primary: true, show: s => s.seen.length === 3 && !s.calm }],
      readout: s => ({ icon: 'search', label: 'תנועות שנבדקו', value: `${s.seen.length} מתוך 3` }),
      prompt: 'געו בכל סימן שאלה.',
      say: S1,
      act(s, a, t) {
        if (a.k) {
          if (s.seen.includes(a.k)) return { toast: ['info', t.again] };
          s.seen.push(a.k);
          return { toast: ['info', t[a.k], 2800], prompt: s.seen.length === 3 ? 'מה יקרה כשהרוח תיפסק?' : null };
        }
        if (a.c === 'calm') { s.calm = true; return { toast: ['hint', t.calm, 4200], play: 'find', done: true }; }
      },
      hints: { look: 'געו בסימן שאלה שעוד לא בדקתם.', calm: 'לחצו ״מחכים לרגע בלי רוח״.', thinkLook: 'מה עוד יכול לזוז בצמרת, חוץ מציפור?', thinkCalm: 'מה זז בגלל הרוח, ומה זז בעצמו?' },
      hint(s) { return s.seen.length === 3 ? [this.hints.calm, 'c:calm', this.hints.thinkCalm] : [this.hints.look, `k:${MOVERS.find(m => !s.seen.includes(m.k)).k}`, this.hints.thinkLook]; },
      conclusion: 'עלה זז ברוח. ציפור זזה גם בלי רוח.',
      rememberKey: 'motion',
      discovery: { id: 'motion', icon: 'search', text: 'לא כל תנועה היא ציפור שהגיעה לקן.' },
      demo: [{ k: 'leafA' }, { toast: /ברוח/, what: 'a leaf in the wind' }, { k: 'bird' }, { k: 'leafB' }, { shot: '01c-all' }, { c: 'calm' }, { toast: /עדיין זזה/, what: 'only the bird moves without wind' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'on-zoom',
      title: 'מתקרבים בתמונה, לא בשטח',
      goal: 'יותר הגדלה, יותר מידע?',
      scene: zoomScene, update: zoomUpdate,
      init: { zoom: 1, tried: [], hid: false },
      predict: {
        q: 'בהגדלה הכי גבוהה נראה…',
        options: [{ v: 'all', label: 'הכול, גם מאחורי העלים' }, { v: 'part', label: 'פרטים גדולים, אבל פחות סביבה', ok: true }],
        match: 'ניחשתם נכון! בדקו.',
        miss: 'ניחשתם אחרת. בדקו!'
      },
      hits: [{ k: 'leaves', area: [330, 40, 500, 300], label: 'העלים שלפני הקן', show: s => s.zoom === 8 }],
      controls: [{ c: 'zoom', type: 'seg', label: 'הגדלה', icon: 'search', options: [{ v: 1, label: '×1' }, { v: 3, label: '×3' }, { v: 8, label: '×8' }] }],
      readout: s => ({ icon: 'search', label: 'בשדה הראייה', value: s.zoom === 1 ? 'קן, ענפים, ציפור' : s.zoom === 3 ? 'קן וענף' : 'קן ועלים' }),
      prompt: 'שנו את ההגדלה. מה נוסף, ומה נעלם?',
      say: S2,
      act(s, a, t) {
        if (a.c === 'zoom') {
          s.zoom = +a.v; if (!s.tried.includes(s.zoom)) s.tried.push(s.zoom);
          return { toast: ['info', t[`z${s.zoom}`], 2800], prompt: s.zoom === 8 && !s.hid ? 'מה מסתתר מאחורי העלים? געו בהם.' : null };
        }
        if (a.k === 'leaves') { s.hid = true; return { toast: ['hint', t.hid, 4200], play: 'find', done: true }; }
      },
      hints: { zoom: 'בחרו הגדלה ×8.', leaves: 'געו בעלים שלפני הקן.', thinkZoom: 'מה קורה לשדה הראייה כשמגדילים?', thinkLeaves: 'ההגדלה עוברת דרך עלים?' },
      hint(s) { return s.zoom === 8 ? [this.hints.leaves, 'k:leaves', this.hints.thinkLeaves] : [this.hints.zoom, 'c:zoom', this.hints.thinkZoom]; },
      conclusion: 'הגדלה מראה פחות סביבה, ולא רואה דרך עלים.',
      rememberKey: 'zoom',
      discovery: { id: 'zoom', icon: 'search', text: 'יותר הגדלה אינה בהכרח יותר מידע.' },
      demo: [{ c: 'predict', v: 'all' }, { c: 'zoom', v: 3 }, { toast: /יצאה מהתמונה/, what: 'the bird left the view' }, { c: 'zoom', v: 8 }, { shot: '02a-zoom' }, { k: 'leaves' }, { toast: /מסתירים/, what: 'leaves still hide the nest' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'on-sight',
      title: 'אותה ציפור, שתי תצפיות',
      goal: 'הציפור נעלמה. היא עזבה?',
      scene: sightScene, update: sightUpdate,
      init: { from: 'a', phase: '', watched: [] },
      predict: {
        q: 'ציפור נעלמה מאחורי ענף. מה אפשר לומר?',
        options: [{ v: 'gone', label: 'היא עזבה' }, { v: 'unknown', label: 'לא יודעים', ok: true }],
        match: 'ניחשתם נכון! בדקו.',
        miss: 'ניחשתם אחרת. בדקו!'
      },
      controls: [
        { c: 'from', type: 'seg', label: 'מאיפה צופים?', icon: 'search', options: Object.entries(SPOTS).map(([v, p]) => ({ v, label: p.label })) },
        { c: 'watch', label: 'צופים דקה', icon: 'clock', primary: true }
      ],
      readout: s => ({ icon: 'search', label: 'נקודות שנבדקו', value: `${s.watched.length} מתוך 2` }),
      prompt: 'בחרו נקודה וצפו דקה.',
      say: S3,
      act(s, a, t) {
        if (a.c === 'from') { s.from = a.v; s.phase = ''; return { silent: true }; }
        if (a.c === 'watch') { s.phase = 'fly'; return { after: [1000, { k: '_sit' }], lock: true, silent: true }; }
        if (a.k === '_sit') {
          s.phase = 'sit'; if (!s.watched.includes(s.from)) s.watched.push(s.from);
          return s.watched.length === 2 ? { toast: ['hint', t[s.from], 4200], play: 'find', done: true } : { toast: ['info', t[s.from], 3400], prompt: t.more };
        }
      },
      hints: { from: 'בחרו את הנקודה השנייה.', watch: 'לחצו ״צופים דקה״.', thinkFrom: 'מה רואים מנקודה אחרת?', thinkWatch: 'מה יקרה בדקה הקרובה?' },
      hint(s) { return s.watched.includes(s.from) ? [this.hints.from, 'c:from', this.hints.thinkFrom] : [this.hints.watch, 'c:watch', this.hints.thinkWatch]; },
      conclusion: 'מנקודה אחת היא נעלמה. מנקודה אחרת היא שם.',
      rememberKey: 'hidden',
      discovery: { id: 'hidden', icon: 'question', text: '״לא ראיתי ציפור״ אינו ״לא הייתה ציפור״.' },
      paths: [{ name: 'the same spot twice', demo: [{ c: 'watch' }, { wait: 1400 }, { c: 'watch' }, { wait: 1400 }, { toast: /עזבה/ }] }],
      demo: [{ c: 'watch' }, { wait: 1300 }, { toast: /נעלמה/, what: 'from spot A the bird is hidden' }, { c: 'from', v: 'b' }, { c: 'watch' }, { wait: 1300 }, { toast: /יושבת/, what: 'from spot B it is there' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'on-day',
      title: 'ביקור שאיש לא ראה',
      goal: 'כמה ביקורים היו ביום?',
      scene: dayScene, update: dayUpdate,
      init: { win: '', done: [], phase: '', all: false },
      controls: [
        { c: 'win', type: 'seg', label: 'מתי צופים?', icon: 'clock', options: Object.entries(WINDOWS).map(([v, w]) => ({ v, label: w.label })) },
        { c: 'cam', label: 'מה צילמה המצלמה כל היום?', icon: 'search', primary: true, show: s => s.done.length >= 2 && !s.all }
      ],
      readout: s => ({ icon: 'clock', label: 'תצפיות', value: `${s.done.length}` }),
      prompt: 'בחרו זמן תצפית.',
      say: S4,
      act(s, a, t) {
        if (a.c === 'win') { s.win = a.v; s.phase = 'fly'; return { after: [900, { k: '_end' }], lock: true, silent: true }; }
        if (a.k === '_end') {
          if (!s.done.includes(s.win)) s.done.push(s.win);
          s.phase = countIn(s.win) ? 'feed' : '';
          return { toast: ['info', t[s.win], 3400], prompt: s.done.length >= 2 ? 'ומה קרה בשאר היום?' : t.more };
        }
        if (a.c === 'cam') { s.all = true; s.phase = 'feed'; return { toast: ['hint', t.cam, 4400], play: 'find', done: true }; }
      },
      hints: { win: 'בחרו זמן תצפית אחר.', cam: 'לחצו ״מה צילמה המצלמה כל היום?״.', thinkWin: 'אותו אורך תצפית בשעה אחרת. מה יקרה?', thinkCam: 'האם התצפיות שלכם כיסו את כל היום?' },
      hint(s) { return s.done.length >= 2 ? [this.hints.cam, 'c:cam', this.hints.thinkCam] : [this.hints.win, 'c:win', this.hints.thinkWin]; },
      conclusion: 'מתי צופים וכמה זמן, משנה את מה שרושמים.',
      rememberKey: 'time',
      discovery: { id: 'time', icon: 'clock', text: 'זמן התצפית ומשכה משפיעים על המידע.' },
      demo: [{ c: 'win', v: 'noon' }, { wait: 1200 }, { toast: /אף ביקור/, what: 'ten quiet minutes at noon' }, { c: 'win', v: 'after' }, { wait: 1200 }, { toast: /3 ביקורים/, what: 'an hour in the afternoon' }, { c: 'cam' }, { toast: /10 ביקורים/, what: 'the whole day' }]
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם מהחלל מצלמים מרחוק.',
      scene: uid => craftScene(uid, 'shared/satellite', { label: 'לוויין תצפית במסלול מעל כדור הארץ', w: 300, x: 450, y: 140, q: [[-60, 40], [70, 40]] }),
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למצלמת הלוויין…',
      story: 'לוויין מצלם את הארץ מגובה רב. מה הוא יכול לראות?',
      console: { kind: 'sim', play: 'on-orbit', title: 'מבט מהמסלול',
        scene: orbitScene, update: orbitUpdate,
        init: { fov: 'wide', pass: 1, tried: ['wide'] },
        controls: [
          { c: 'fov', type: 'seg', label: 'שדה ראייה', icon: 'search', options: [{ v: 'wide', label: 'רחב' }, { v: 'narrow', label: 'צר' }] },
          { c: 'pass', label: 'המעבר הבא', icon: 'satellite', show: s => s.pass === 1 }
        ],
        prompt: 'השוו אזור רחב לצר, ואז מעבר אחר.',
        say: S5,
        act(s, a, t) {
          if (a.c === 'fov') { s.fov = a.v; if (!s.tried.includes(a.v)) s.tried.push(a.v); }
          if (a.c === 'pass') s.pass = 2;
          const done = s.tried.length === 2 && s.pass === 2;
          const say = a.c === 'pass' ? t.pass : t[s.fov];
          return done ? { toast: ['hint', say, 4200], play: 'find', done: true } : { toast: ['info', say, 3200] };
        },
        hints: { fov: 'בחרו שדה ראייה צר.', pass: 'לחצו ״המעבר הבא״.', thinkFov: 'מה רואים באזור קטן?', thinkPass: 'הלוויין לא נמצא מעל כל הזמן. מה עוד משתנה?' },
        hint(s) { return s.tried.length < 2 ? [this.hints.fov, 'c:fov', this.hints.thinkFov] : [this.hints.pass, 'c:pass', this.hints.thinkPass]; },
        demo: [{ c: 'fov', v: 'narrow' }, { toast: /אין פרטים חדשים/, what: 'zooming adds no detail' }, { c: 'pass' }, { toast: /ענן/, what: 'another pass, a cloud' }] },
      where: 'מהחלל רואים אזור גדול, לא כל פרט.',
      trueTag: 'זה קורה באמת',
      trueStory: 'הלוויין Landsat מצלם כל מקום בכדור הארץ פעם ב־16 יום. כל נקודה בתמונה שלו מכסה כ־30 על 30 מטר, יותר ממגרש כדורסל.',
      source: 'מקור: NASA, Landsat',
      promptBridge: 'מצאו לכל דבר מהקן תאום בחלל.',
      bridgeQ: 'הקן והלוויין: אותה חידה',
      earthHead: 'ליד הקן', earthHeadIcon: 'search',
      spaceHead: 'בחלל',
      pairs: [
        { id: 'cover', earth: 'עלים מסתירים את הקן', earthIcon: 'plant', space: 'ענן מסתיר את השטח', spaceIcon: 'cloud', why: 'מה שמוסתר לא נראה, גם במצלמה טובה.' },
        { id: 'when', earth: 'צפינו רק 10 דקות', earthIcon: 'clock', space: 'הלוויין עובר רק פעם בכמה ימים', spaceIcon: 'satellite', why: 'רואים רק מה שקורה בזמן התצפית.' }
      ],
      decoys: [{ space: 'לוויין שרואה ביצים בקן', spaceIcon: 'search', why: 'מהחלל לא רואים פרטים קטנים כל כך.' }],
      sparkTitle: 'ומה עם עומר?',
      spark: 'איך יאספו מידע על הקן בלי להפריע לציפורים?',
      rememberKey: 'space'
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'מה אנחנו באמת יודעים?',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'מרחוק רואים רק חלק: מה שלא מוסתר, ורק בזמן שצופים.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לעומר, לנגה ולחוג הטבע.' },
        { icon: 'search', label: 'מה ראו באמת?', text: 'תנועות, קן, וציפור בחלק מהזמן.' },
        { icon: 'question', label: 'מה עדיין השערה?', text: 'מה קרה כשאיש לא צפה, ומאחורי העלים.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'איזה מידע הייתם רוצים לאסוף כדי להבין מה קורה בקן, בלי להפריע לציפורים?',
      ask: ['מאיזו נקודה מותרת רואים הכי טוב?', 'איך משווים תצפיות באורך שונה?', 'מה קורה בקן כשאיש לא צופה?'],
      hint: 'הסבירו לחבר: למה ״לא ראיתי״ אינו ״לא היה״?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

// מרחב חקר: בדיקת גשר. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/inspect-bridge.html (״בדיקת גשר״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · שתי תמונות (זווית ואור) · נקודות תצפית בטוחות · מה חשוב? · שדר מהחלל (זרוע סורקת) · האתגר נחשף.
import { initTheme, photoScene, photoUpdate, spotArea, baseArea, bankScene, bankUpdate, POINTS, SHOWS, PARTS_N, MID_AREA, gateScene, gateUpdate, boomScene, boomUpdate } from '../../art/inspect-bridge.js';
import { craftScene } from '../../space/art.js';

initTheme();

const S1 = {
  spot: 'רגע. צולמו מאותה נקודה ובאותה שעה?',
  look: 'השוו את מה שכתוב מתחת לתמונות.',
  aligned: 'עכשיו העמוד באותו מקום.',
  light: 'ועדיין יש כתם. מה עוד שונה?',
  surprise: 'הפתעה! הכתם נעלם. זה היה צל.',
  again: 'עכשיו הכול כמו אז. מה שונה?',
  found: 'כאן! האדמה ליד התמיכה נשטפה. ומה מתחת למים?',
  miss: { view: 'עדיין לא אותה נקודה.', early: 'אולי. אבל בזווית ובאור אחרים, קשה לדעת.' }
};
const S2 = {
  show: { p1: 'המעקה והתמיכה השמאלית.', p2: 'השמאלית והאמצעית, עד המים.', p3: 'הימנית והאמצעית, עד המים.', p4: 'המעקה והתמיכה הימנית.' },
  mid: 'געו באזור המוסתר שעדיין לא נבדק.',
  surprise: 'הבסיס שמתחת למים! מאף נקודה בטוחה לא רואים אותו.',
  miss: { mid: 'בדקו קודם משתי הגדות.' }
};
const S3 = {
  saved: 'הסריקה נשמרה.',
  angle: 'הסריקות לא תואמות! המשבצות זזו.',
  pos: 'מה שונה מהסריקה הקודמת?',
  rescan: 'סורקים שוב?',
  cmp: 'יש סריקה חדשה. משווים?',
  found: 'באותה תנוחה: אריח אחד השתנה!',
  miss: { scan: 'קודם סורקים.' }
};

export default {
  id: 'inspect-bridge',
  layout: 'ref',
  domain: 'inspect',
  domainName: 'בדיקת מקומות',
  title: 'בדיקת גשר',
  article: 'inspect-bridge.html',
  domainHub: 'challenge-inspect.html',
  sourceUrl: 'https://www.nasa.gov/mission/sts-114/',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/inspect-bridge/scene.webp', imageSmall: 'assets/inspect-bridge/scene-640.webp',
      from: 'שדר מהשמורה',
      quote: 'תמר: ״אתמול עברנו כאן. למה מחסום?״',
      lines: ['אחרי גשם חזק, הפקח סגר את הגשר.', 'מלמעלה הוא נראה רגיל. ומה מתחתיו?'],
      mission: 'המשימה: לגלות מה מקשה לבדוק את הגשר.',
      cta: 'יוצאים לגדה'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'bridge-photos',
      title: 'שתי תמונות',
      goal: 'הגשר השתנה, או רק התמונה?',
      scene: photoScene, update: photoUpdate,
      predict: { q: 'יש כתם כהה בתמונה החדשה. זה סדק חדש?', options: [{ v: 'crack', label: 'כן, סדק' }, { v: 'check', label: 'עוד לא יודעים', ok: true }],
        match: 'נכון. קודם בודקים.', miss: 'הפעם הפתיע!' },
      init: { view: 2, noon: true, spotSeen: false, found: false },
      hits: [
        { k: 'spot', area: s => spotArea(s.view), label: 'הכתם הכהה', show: s => s.noon && !s.found },
        { k: 'base', area: s => baseArea(s.view), label: 'בסיס התמיכה', show: s => !s.found }
      ],
      controls: [
        { c: 'view', type: 'seg', label: 'נקודת צילום', icon: 'search', options: [{ v: 0, label: '1' }, { v: 1, label: '2' }, { v: 2, label: '3' }], off: s => !s.spotSeen },
        { c: 'noon', type: 'seg', label: 'שעה', icon: 'clock', options: [{ v: 0, label: 'בוקר' }, { v: 1, label: 'צהריים' }], off: s => s.view !== 0 }
      ],
      prompt: 'מה השתנה בגשר? געו במה שנראה חשוד.',
      say: S1,
      act(s, a, t) {
        if (a.k === 'spot') { s.spotSeen = true; return { toast: ['hint', t.spot, 3600], prompt: t.look }; }
        if (a.c === 'view') { s.view = a.v; return s.view === 0 ? { toast: ['good', t.aligned], prompt: t.light, play: 'good' } : { toast: ['info', t.miss.view] }; }
        if (a.c === 'noon') { s.noon = !!a.v; return s.noon ? {} : { toast: ['hint', t.surprise, 3600], prompt: t.again, play: 'find' }; }
        if (a.k === 'base') {
          if (s.view !== 0 || s.noon) return { toast: ['info', t.miss.early] };
          s.found = true; return { toast: ['good', t.found, 3000], done: true, play: 'find' };
        }
      },
      hints: { spot: 'געו בכתם הכהה.', view: 'בחרו נקודת צילום 1.', light: 'בחרו ״בוקר״.', base: 'געו בבסיס התמיכה.',
        think: { spot: 'מה נראה אחרת בתמונה החדשה?', view: 'מאיזו נקודה צולמה התמונה הקודמת?', light: 'באיזו שעה צולמה התמונה הקודמת?', base: 'הנקודה והשעה זהות. מה עדיין שונה?' } },
      hint(s) { const H = this.hints, T = this.hints.think, k = !s.spotSeen ? 'spot' : s.view ? 'view' : s.noon ? 'light' : 'base'; return [H[k], { spot: 'k:spot', view: 'c:view', light: 'c:noon', base: 'k:base' }[k], T[k]]; },
      conclusion: 'צל יכול להיראות כמו סדק!',
      rememberKey: 'photos',
      discovery: { id: 'photos', icon: 'search', text: 'משווים תמונות רק מאותה נקודה ובאותו אור.' },
      demo: [{ c: 'predict', v: 'check' }, { k: 'spot' }, { c: 'view', v: 0 }, { shot: '02a-aligned' }, { c: 'noon', v: 0 }, { toast: /צל/, what: 'the dark spot was a shadow' }, { k: 'base' }],
      paths: [
        { name: 'another viewpoint', demo: [{ k: 'spot' }, { c: 'view', v: 1 }, { toast: /עדיין לא אותה נקודה/ }] },
        { name: 'the base before same view and light', demo: [{ k: 'spot' }, { k: 'base' }, { toast: /קשה לדעת/ }] }
      ]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'bridge-banks',
      title: 'מה רואים מהגדה?',
      goal: 'רואים הכול ממקום בטוח?',
      scene: bankScene, update: bankUpdate,
      init: { tried: [], last: null, found: false },
      predict: {
        q: 'יש נקודה שממנה רואים הכול?',
        options: [{ v: 'yes', label: 'כן, יש' }, { v: 'no', label: 'לא, משהו יוסתר', ok: true }]
      },
      hits: [
        ...Object.keys(POINTS).map((p, i) => ({ k: p, area: POINTS[p], label: `נקודת תצפית ${i + 1}` })),
        { k: 'mid', area: MID_AREA, label: 'המים העכורים', show: s => !s.found }
      ],
      readout: s => { const seen = new Set(s.tried.flatMap(p => SHOWS[p])); return { icon: 'search', label: 'חלקים שנבדקו', value: `${seen.size} מתוך ${PARTS_N}`, tone: seen.size === PARTS_N - 1 ? 'warn' : '' }; },
      prompt: 'געו במצלמות שעל הגדות. אין לעלות על הגשר.',
      say: S2,
      act(s, a, t) {
        const seenN = () => new Set(s.tried.flatMap(p => SHOWS[p])).size;
        if (a.k === 'mid') {
          if (seenN() < PARTS_N - 1) return { toast: ['info', t.miss.mid] };
          s.found = true;
          return { toast: ['hint', t.surprise, 4000], done: true, play: 'find' };
        }
        if (!s.tried.includes(a.k)) s.tried.push(a.k);
        s.last = a.k;
        return seenN() === PARTS_N - 1 ? { toast: ['info', t.show[a.k]], prompt: t.mid } : { toast: ['info', t.show[a.k]] };
      },
      hints: { pts: 'געו בנקודות משני צדי הנחל.', mid: 'געו במים ליד התמיכה האמצעית.' },
      hint(s) {
        const seen = new Set(s.tried.flatMap(p => SHOWS[p]));
        if (seen.size < PARTS_N - 1) { const next = Object.keys(POINTS).find(p => !s.tried.includes(p) && SHOWS[p].some(x => !seen.has(x))); return [this.hints.pts, `k:${next}`, 'מה רואים מהגדה השנייה?']; }
        return [this.hints.mid, 'k:mid', 'איזה חלק עוד לא סומן בירוק?'];
      },
      conclusion: 'מכל נקודה רואים רק חלק. מה שמתחת למים נשאר מוסתר.',
      rememberKey: 'banks',
      discovery: { id: 'banks', icon: 'question', text: 'חשוב לדעת גם מה נשאר מוסתר.' },
      demo: [{ c: 'predict', v: 'no' }, { k: 'p1' }, { k: 'p4' }, { k: 'p2' }, { shot: '03a-views' }, { k: 'mid' }, { toast: /מתחת למים/, what: 'the base under the water stays hidden' }],
      paths: [
        { name: 'the water before both banks', demo: [{ k: 'p1' }, { k: 'mid' }, { toast: /משתי הגדות/ }] },
        { name: 'two viewpoints on one bank are not enough', demo: [{ k: 'p1' }, { k: 'p2' }, { k: 'mid' }, { toast: /משתי הגדות/ }] }
      ]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מתי לפתוח את הגשר?',
      goal: 'מה צריכים אנשי המקצוע?',
      scene: gateScene, update: gateUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      think: 'מה עוד לא יודעים על הגשר? ומה זה עולה למטיילים?',
      options: [
        { id: 'open', label: 'לפתוח רק להולכי רגל', result: 'נוח. אבל איש לא ראה מה מתחת למים.', effect: 'open', icon: 'question' },
        { id: 'wait', label: 'להשאיר סגור עד הבדיקה', result: 'בטוח. אבל הולכים בשביל עוקף ארוך.', effect: 'wait', icon: 'clock' }
      ],
      need: {
        q: 'מה הפקח באמת צריך?',
        think: 'הסתכלו על שתי התוצאות. מה חסר בשתיהן?',
        options: [
          { label: 'לפתוח מהר', why: 'עדיין לא יודעים אם הגשר בטוח.' },
          { label: 'לדעת מה מתחת למים, בלי להיכנס', ok: true, why: 'כך יודעים מתי לפתוח, בלי סכנה.' },
          { label: 'לסגור לתמיד', why: 'אולי הגשר תקין. בלי לבדוק, לא יודעים.' }
        ]
      },
      conclusion: 'מידע אמין, ממרחק בטוח.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'צריך מידע על מקום קשה לגישה, בלי להתקרב.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל יש מקום שקשה לראות.',
      scene: uid => craftScene(uid, 'inspect-bridge/space-shuttle-underside', { label: 'מעבורת חלל במסלול, מבט מלמטה', w: 250, x: 470, y: 165, q: [[-40, 30], [30, 70]] }),
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למעבורת…',
      story: 'מגן החום בבטן המעבורת. מהחלונות לא רואים אותו.',
      console: { kind: 'sim', play: 'bridge-boom', title: 'הזרוע הסורקת',
        scene: boomScene, update: boomUpdate,
        init: { pos: 2, scanned: [], scanning: false, compared: false, msg: '', runs: 0, mismatch: false },
        controls: [
          { c: 'scan', label: 'סורקים', icon: 'search', primary: true, off: s => s.scanning },
          { c: 'compare', label: 'משווים לסריקה הקודמת', icon: 'scale', show: s => s.runs > 0, off: s => s.scanning },
          { c: 'pos', type: 'seg', label: 'תנוחת הזרוע', options: [{ v: 0, label: '1' }, { v: 1, label: '2' }, { v: 2, label: '3' }], show: s => s.mismatch, off: s => s.scanning }
        ],
        prompt: 'סורקים את מגן החום.',
        say: S3,
        act(s, a, t) {
          if (a.c === 'scan') { s.scanning = true; s.scanned = []; s.msg = ''; return { after: [1500, { c: '_done' }], lock: true }; }
          if (a.c === '_done') { s.scanning = false; s.runs += 1; s.scanned = [0, 1, 2, 3, 4, 5, 6, 7]; return { toast: ['info', t.saved], prompt: t.cmp, silent: true }; }
          if (a.c === 'compare') {
            if (s.pos !== 0) { s.mismatch = true; s.msg = t.angle; return { toast: ['oops', t.angle, 3200], prompt: t.pos, play: 'oops' }; }
            s.compared = true; s.msg = t.found; return { toast: ['hint', t.found, 3600], done: true, play: 'find' };
          }
          if (a.c === 'pos') { s.pos = a.v; s.runs = 0; s.scanned = []; s.msg = ''; return { prompt: t.rescan }; }
        },
        hints: { scan: 'לחצו ״סורקים״.', cmp: 'לחצו ״משווים״.', pos: 'בחרו תנוחה 1, וסרקו שוב.',
          think: { scan: 'מה צריך כדי שיהיה מה להשוות?', cmp: 'איך יודעים אם משהו השתנה?', pos: 'באיזו תנוחה נעשתה הסריקה הקודמת?' } },
        hint(s) { const k = s.runs === 0 && !(s.mismatch && s.pos !== 0) ? 'scan' : s.mismatch && s.pos !== 0 ? 'pos' : 'cmp'; return [this.hints[k], { scan: 'c:scan', cmp: 'c:compare', pos: 'c:pos' }[k], this.hints.think[k]]; },
        demo: [{ c: 'scan' }, { c: 'compare' }, { toast: /לא תואמות/, what: 'a scan from another arm pose cannot be compared' }, { c: 'pos', v: 0 }, { c: 'scan' }, { shot: '05a-console' }, { c: 'compare' }, { toast: /אריח/, what: 'same pose shows the change' }],
        paths: [{ name: 'another wrong pose', demo: [{ c: 'scan' }, { c: 'compare' }, { toast: /לא תואמות/ }, { c: 'pos', v: 1 }, { c: 'scan' }, { c: 'compare' }, { toast: /לא תואמות/ }] }] },
      where: 'רק אותה תנוחה מראה מה השתנה.',
      trueTag: 'זה קורה באמת',
      trueStory: 'אחרי אסון קולומביה הוסיפו למעבורות מוט ארוך עם לייזר ומצלמות. הזרוע הרובוטית הזיזה אותו, ובכל טיסה סרקו את מגן החום.',
      source: 'מקור: NASA, חיישני הזרוע של המעבורת',
      promptBridge: 'חברו כל דבר לתאום שלו.',
      bridgeQ: 'הגשר והמעבורת: אותה חידה',
      earthHead: 'ליד הגשר', earthHeadIcon: 'search',
      spaceHead: 'במעבורת',
      pairs: [
        { id: 'under', earth: 'החלק שמתחת לגשר', earthIcon: 'question', space: 'מגן החום בבטן המעבורת', spaceIcon: 'satellite', why: 'החלק החשוב מוסתר.' },
        { id: 'same', earth: 'אותה נקודה, אותו אור', earthIcon: 'search', space: 'סריקה מאותה תנוחה', spaceIcon: 'scale', why: 'משווים רק מה שצולם באותו אופן.' }
      ],
      decoys: [{ space: 'סריקה מתנוחה אחרת', spaceIcon: 'scale', why: 'בתנוחה אחרת אי אפשר להשוות.' }],
      sparkTitle: 'ומה עם תמר?',
      spark: 'מה עוד תרצו לברר על הגשר?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל משווים רק סריקות מאותה תנוחה.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אנשי המקצוע צריכים מידע אמין על חלקי הגשר המוסתרים, ממרחק בטוח.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לפקח ולאנשי המקצוע.' },
        { icon: 'search', label: 'מה מקשה?', text: 'חלקים מוסתרים, זווית ואור שמשתנים.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'תיעוד שמראה בדיוק איזה חלק ומתי.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'בחרו שאלת חקר. בהמשך גבשו רעיון משלכם בכיתה.',
      ask: ['מה קורה לקרקע אחרי גשם?', 'איך משווים תמונות מבדיקות שונות?', 'מי מחליט מתי לפתוח גשר?'],
      hint: 'הסבירו לחבר: איך צל יכול להיראות כמו סדק?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

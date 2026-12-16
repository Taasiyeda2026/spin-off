// מרחב חקר: בדיקת גשר. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/inspect-bridge.html (״בדיקת גשר״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · שתי תמונות (זווית ואור) · נקודות תצפית בטוחות · מה חשוב? · שדר מהחלל (זרוע סורקת) · האתגר נחשף.
import { photoScene, photoUpdate, bankScene, bankUpdate, POINTS, SHOWS, gateScene, gateUpdate, boomScene, boomUpdate } from '../../art/inspect-bridge.js';
import { stationScene } from '../../space/art.js';

const PAN = [120, 50, 0];
const S1 = {
  spot: 'כתם כהה! סדק? אבל העמוד לא באותו מקום בתמונות.',
  aligned: 'עכשיו העמוד באותו מקום בשתי התמונות.',
  light: 'ומה עם האור? הבדיקה הקודמת צולמה בבוקר.',
  surprise: 'הפתעה! הכתם נעלם. הוא היה רק צל.',
  again: 'השוו שוב. מה באמת שונה?',
  found: 'כאן! האדמה ליד התמיכה נשטפה.',
  miss: { view: 'העמוד עדיין לא באותו מקום. נסו נקודה אחרת.', early: 'קודם צלמו מאותה נקודה ובאותו אור.' }
};
const S2 = {
  prompt: 'אסור לעלות על הגשר. געו בנקודות התצפית על הגדה.',
  show: { p1: 'רואים את המעקה ואת התמיכה הימנית.', p2: 'רואים רק את התמיכה הימנית.', p3: 'רואים רק את התמיכה השמאלית.', p4: 'רואים את המעקה ואת התמיכה השמאלית.' },
  mid: 'ומה עם התמיכה שבאמצע הנחל?',
  surprise: 'אף נקודה בטוחה לא מראה אותה! המים עכורים והיא רחוקה.',
  miss: { mid: 'קודם בדקו מה רואים מהנקודות.' }
};
const S3 = {
  prompt: 'סורקים את מגן החום של המעבורת.',
  saved: 'הסריקה של היום נשמרה. עכשיו משווים.',
  angle: 'הזרוע בתנוחה אחרת. אי אפשר להשוות!',
  pos: 'בחרו תנוחה 1, כמו בסריקה הקודמת, וסרקו שוב.',
  found: 'באותה תנוחה רואים: אריח אחד השתנה!',
  miss: { scan: 'קודם סורקים.' }
};

export default {
  id: 'inspect-bridge',
  domain: 'inspect',
  domainName: 'בדיקת מקומות',
  title: 'בדיקת גשר',
  article: 'inspect-bridge.html',
  domainHub: 'challenge-inspect.html',
  sourceUrl: 'https://en.wikipedia.org/wiki/Orbiter_Boom_Sensor_System',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/inspect-bridge/scene.webp', imageSmall: 'assets/inspect-bridge/scene-640.webp',
      from: 'שדר מהשמורה',
      quote: '״אתמול עוד עברנו כאן. למה יש מחסום?״',
      lines: ['אחרי גשם חזק, הגשר נסגר לבדיקה.', 'מלמעלה הוא נראה רגיל. ומה מתחתיו?'],
      mission: 'המשימה שלכם: לגלות מה מקשה לבדוק את הגשר.',
      cta: 'יוצאים לגדה'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'bridge-photos',
      title: 'שתי תמונות של אותו גשר',
      goal: 'האם הגשר השתנה, או רק התמונה?',
      scene: photoScene, update: photoUpdate,
      init: { view: 2, noon: true, spotSeen: false, found: false },
      hits: [
        { k: 'spot', area: s => [40 + 172 + PAN[s.view] - 45, 160, 90, 80], label: 'כתם כהה בתמונה החדשה', show: s => s.noon && !s.found },
        { k: 'base', area: s => [40 + 170 + PAN[s.view] - 55, 250, 110, 80], label: 'הבסיס של התמיכה בתמונה החדשה', show: s => !s.found }
      ],
      controls: [
        { c: 'view', type: 'seg', label: 'נקודת צילום', icon: 'search', options: [{ v: 0, label: '1' }, { v: 1, label: '2' }, { v: 2, label: '3' }], off: s => !s.spotSeen },
        { c: 'noon', type: 'seg', label: 'שעה', icon: 'clock', options: [{ v: 0, label: 'בוקר' }, { v: 1, label: 'צהריים' }], off: s => s.view !== 0 }
      ],
      prompt: 'השוו לתמונה הקודמת. משהו השתנה?',
      coach: 'k:spot',
      say: S1,
      act(s, a, t) {
        if (a.k === 'spot') { s.spotSeen = true; return { toast: ['hint', t.spot, 3600], prompt: 'קודם צלמו מאותה נקודה.', coach: 'c:view' }; }
        if (a.c === 'view') { s.view = a.v; return s.view === 0 ? { toast: ['good', t.aligned], prompt: t.light, coach: 'c:noon', play: 'good' } : { toast: ['info', t.miss.view] }; }
        if (a.c === 'noon') { s.noon = !!a.v; return s.noon ? {} : { toast: ['hint', t.surprise, 3600], prompt: t.again, coach: 'k:base', play: 'find' }; }
        if (a.k === 'base') {
          if (s.view !== 0 || s.noon) return { toast: ['info', t.miss.early] };
          s.found = true; return { toast: ['good', t.found, 3000], done: true, play: 'find' };
        }
      },
      hints: { spot: 'געו בכתם הכהה בתמונה החדשה.', view: 'בחרו נקודת צילום, עד שהעמוד באותו מקום.', light: 'בחרו ״בוקר״.', base: 'געו בבסיס התמיכה בתמונה החדשה.' },
      hint(s) { const H = this.hints; return !s.spotSeen ? [H.spot, 'k:spot'] : s.view ? [H.view, 'c:view'] : s.noon ? [H.light, 'c:noon'] : [H.base, 'k:base']; },
      conclusion: 'משווים רק כשהזווית והאור זהים. אחרת, צל נראה כמו סדק.',
      rememberKey: 'photos',
      discovery: { id: 'photos', icon: 'search', text: 'כדי להשוות תמונות צריך אותה נקודה ואותו אור.' },
      demo: [{ k: 'spot' }, { c: 'view', v: 1 }, { c: 'view', v: 0 }, { shot: '02a-aligned' }, { c: 'noon', v: 0 }, { toast: /צל/, what: 'the dark spot was a shadow' }, { k: 'base' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'bridge-banks',
      title: 'מה רואים מהגדה?',
      goal: 'אפשר לראות את כל הגשר ממקום בטוח?',
      scene: bankScene, update: bankUpdate,
      init: { tried: [], last: null },
      hits: [
        ...Object.keys(POINTS).map((p, i) => ({ k: p, area: POINTS[p], label: `נקודת תצפית ${i + 1}` })),
        { k: 'mid', area: [440, 250, 120, 110], label: 'התמיכה באמצע הנחל', show: s => s.tried.length >= 2 }
      ],
      readout: s => { const seen = new Set(s.tried.flatMap(p => SHOWS[p])); return { icon: 'search', label: 'חלקים שנבדקו', value: `${seen.size} מתוך 4`, tone: seen.size === 3 ? 'warn' : '' }; },
      prompt: S2.prompt,
      coach: 'k:p1',
      say: S2,
      act(s, a, t) {
        if (a.k === 'mid') {
          const seen = new Set(s.tried.flatMap(p => SHOWS[p]));
          if (seen.size < 3) return { toast: ['info', t.miss.mid] };
          return { toast: ['hint', t.surprise, 4000], done: true, play: 'oops' };
        }
        if (!s.tried.includes(a.k)) s.tried.push(a.k);
        s.last = a.k;
        const seen = new Set(s.tried.flatMap(p => SHOWS[p]));
        return seen.size === 3 ? { toast: ['info', t.show[a.k]], prompt: t.mid, coach: 'k:mid' } : { toast: ['info', t.show[a.k]] };
      },
      hints: { pts: 'געו בנקודות התצפית משני צדי הנחל.', mid: 'געו בסימן השאלה שבאמצע.' },
      hint(s) { const seen = new Set(s.tried.flatMap(p => SHOWS[p])); return seen.size < 3 ? [this.hints.pts, s.tried.includes('p1') ? 'k:p4' : 'k:p1'] : [this.hints.mid, 'k:mid']; },
      conclusion: 'יש חלקים שלא רואים מאף נקודה בטוחה. צריך לדעת מה לא נבדק.',
      rememberKey: 'banks',
      discovery: { id: 'banks', icon: 'question', text: 'מכל נקודה רואים רק חלק. חשוב לדעת גם מה נשאר מוסתר.' },
      demo: [{ k: 'p1' }, { k: 'p4' }, { shot: '03a-views' }, { k: 'mid' }, { toast: /אף נקודה/, what: 'the middle support stays hidden' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מתי לפתוח את הגשר?',
      goal: 'מה צריכים אנשי המקצוע?',
      scene: gateScene, update: gateUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'open', label: 'לפתוח, כי מלמעלה נראה בסדר', result: 'נוח לעבור. אבל איש לא ראה מה מתחת לגשר.', effect: 'open', icon: 'question' },
        { id: 'wait', label: 'לחכות לבדיקה מלאה', result: 'בטוח יותר. אבל הולכים בשביל ארוך יותר.', effect: 'wait', icon: 'clock' }
      ],
      conclusion: 'אנשי המקצוע צריכים מידע אמין על החלקים הנסתרים, ממרחק בטוח.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'צריך מידע אמין על מקום קשה לגישה, בלי להתקרב לסכנה.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל יש מקום שקשה לראות.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למעבורת החלל…',
      story: 'מגן החום נמצא בבטן המעבורת. מהחלונות לא רואים אותו.',
      console: { kind: 'sim', play: 'bridge-boom', title: 'הזרוע הסורקת',
        scene: boomScene, update: boomUpdate,
        init: { pos: 2, scanned: [], scanning: false, compared: false, msg: '', runs: 0 },
        controls: [
          { c: 'scan', label: 'סורקים', icon: 'search', primary: true, off: s => s.scanning },
          { c: 'compare', label: 'משווים לסריקה הקודמת', icon: 'scale', show: s => s.runs > 0, off: s => s.scanning },
          { c: 'pos', type: 'seg', label: 'תנוחת הזרוע', options: [{ v: 0, label: '1' }, { v: 1, label: '2' }, { v: 2, label: '3' }], show: s => s.runs > 0 && s.msg === S3.angle || s.pos === 0 }
        ],
        prompt: S3.prompt, coach: 'c:scan',
        say: S3,
        act(s, a, t) {
          if (a.c === 'scan') { s.scanning = true; s.scanned = []; s.msg = ''; return { after: [1500, { c: '_done' }], lock: true }; }
          if (a.c === '_done') { s.scanning = false; s.runs += 1; s.scanned = [0, 1, 2, 3, 4, 5, 6, 7]; return { toast: ['info', t.saved], coach: 'c:compare', silent: true }; }
          if (a.c === 'compare') {
            if (s.pos !== 0) { s.msg = t.angle; return { toast: ['oops', t.angle, 3200], prompt: t.pos, coach: 'c:pos', play: 'oops' }; }
            s.compared = true; s.msg = t.found; return { toast: ['hint', t.found, 3600], done: true, play: 'find' };
          }
          if (a.c === 'pos') { s.pos = a.v; s.runs = 0; return s.pos === 0 ? { coach: 'c:scan' } : {}; }
        },
        hints: { scan: 'לחצו ״סורקים״.', cmp: 'לחצו ״משווים לסריקה הקודמת״.', pos: 'בחרו תנוחה 1 וסרקו שוב.' },
        hint(s) { return s.runs === 0 ? [this.hints.scan, 'c:scan'] : s.msg === S3.angle && s.pos !== 0 ? [this.hints.pos, 'c:pos'] : [this.hints.cmp, 'c:compare']; },
        demo: [{ c: 'scan' }, { c: 'compare' }, { toast: /תנוחה אחרת/, what: 'a different arm angle cannot be compared' }, { c: 'pos', v: 0 }, { c: 'scan' }, { shot: '05a-console' }, { c: 'compare' }, { toast: /אריח/, what: 'same angle shows the change' }] },
      where: 'רק סריקה מאותה תנוחה מראה מה באמת השתנה.',
      trueTag: 'זה קורה באמת',
      trueStory: 'אחרי אסון קולומביה, למעבורות החלל נוספה זרוע ארוכה עם לייזר ומצלמות. בכל טיסה סרקו בה את מגן החום והשוו בין הסריקות.',
      source: 'מקור: NASA, מערכת החיישנים בקצה הזרוע של המעבורת',
      promptBridge: 'מה דומה? געו בכל דבר מהגדה.',
      bridgeQ: 'הגשר והמעבורת: אותה חידה',
      earthHead: 'ליד הגשר', earthHeadIcon: 'search',
      spaceHead: 'במעבורת',
      pairs: [
        { id: 'under', earth: 'החלק שמתחת לגשר', earthIcon: 'question', space: 'מגן החום בבטן המעבורת', spaceIcon: 'satellite', why: 'החלק החשוב נמצא במקום שלא רואים.' },
        { id: 'same', earth: 'תמונה מאותה נקודה ובאותו אור', earthIcon: 'search', space: 'סריקה מאותה תנוחה', spaceIcon: 'scale', why: 'משווים רק מה שצולם באותו אופן.' }
      ],
      sparkTitle: 'ומה עם תמר?',
      spark: 'בחלל מתכננים מראש איך להשוות. מה תרצו לדעת על הבדיקה של הגשר?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, בודקים מרחוק ומשווים רק סריקות שנעשו באותו אופן.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אנשי המקצוע צריכים מידע אמין על חלקי הגשר המוסתרים, ממרחק בטוח.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לפקח השמורה ולאנשי המקצוע.' },
        { icon: 'search', label: 'מה מקשה?', text: 'חלקים מוסתרים, זווית ואור שמשתנים.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'תיעוד שמראה בדיוק איזה חלק ומתי.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: איך צל יכול להיראות כמו סדק?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

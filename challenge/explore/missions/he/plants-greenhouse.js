// מרחב חקר: החממה. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/plants-greenhouse.html (״החממה״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · שלושה שתילים (גובה לבד לא מספר) · מתחת לאדמה (מבחוץ לא רואים את העומק) · אור לאורך ימים
// (השתיל שהתארך בצל אינו בריא יותר) · השוואה הוגנת (דבר אחד בכל פעם) · שדר מהחלל (תא גידול בתחנה) · האתגר נחשף.
import { initTheme, SEEDS, SEED_HITS, tableScene, tableUpdate, POTS, SOIL_HITS, soilScene, soilUpdate, lightScene, lightUpdate, LIGHT, fairScene, fairUpdate, CHAMBER_HITS, chamberScene, chamberUpdate } from '../../art/plants-greenhouse.js';
import { craftScene } from '../../space/art.js';

initTheme();

const S1 = {
  tall: 'הכי גבוה. אבל העלים בהירים והגבעול דק.',
  mid: 'נמוך יותר. עלים ירוקים, גבעול עבה.',
  low: 'נמוך, והעלים שמוטים.',
  again: 'כבר בדקתם אותו. נסו שתיל אחר.',
  sorted: 'הגבוה לא בהכרח הרענן ביותר!'
};
const S2 = {
  top: 'מלמעלה האדמה נראית לחה.',
  dry: 'בעומק: יבש!',
  moist: 'בעומק: לח.',
  cut: 'בחתך: בא׳ לח רק למעלה; בב׳ גם העומק לח.',
  again: 'בדקו את פני האדמה בעציץ השני.',
};
const S3 = {
  shade: 'בצל: ב׳ התארך, אך הגבעול דק.',
  normal: 'אותו אור, אותה תוצאה.',
  extra: 'בתאורה נוספת: ב׳ ירוק וחזק.',
  pick: 'בחרו קודם כמה אור יקבל ב׳.',
  more: 'ועכשיו נסו צל.'
};
const S4 = {
  none: 'הכול זהה. שנו דבר אחד בב׳.',
  two: 'שני דברים שונים! אי אפשר לדעת מה גרם.',
  light: 'רק האור שונה: ב׳ התארך.',
  water: 'רק המים שונים: ב׳ נבל.',
  rest: 'ב׳ חזר למים רגילים, והתאושש.',
  more: 'ומה יקרה עם מים רגילים?'
};
const S5 = {
  led: 'מנורות LED מספקות אור לצמחים גם בלי שמש ישירה.',
  water: 'ב־Veggie המים מגיעים לשורשים דרך פתילים וכריות שתילה.',
  cam: 'במתקן APH יש חיישנים ומצלמות למעקב אחרי תנאי הגידול.',
  again: 'כבר בדקתם. מה עוד יש בתא?'
};

export default {
  id: 'plants-greenhouse',
  layout: 'ref',
  stageNames: ['המשימה', 'מתחת לאדמה', 'שבוע של אור', 'השוואה הוגנת', 'שדר מהחלל', 'האתגר נחשף'],
  domain: 'plants',
  domainName: 'צמחים וחקלאות',
  title: 'החממה',
  article: 'plants-greenhouse.html',
  domainHub: 'challenge-plants.html',
  sourceUrl: 'https://www.nasa.gov/exploration-research-and-technology/growing-plants-in-space/',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: '../../images/challenges/plants/greenhouse.png',
      from: 'שדר מהחממה',
      quote: '״הוא בטח השתיל הכי מוצלח!״',
      lines: ['מיכל ראתה שתיל גבוה מכל השאר.', 'אבל העלים שלו שמוטים.'],
      mission: 'גלו: איך הגבוה נראה חלש?',
      cta: 'נכנסים לחממה'
    } }, { mechanic: 'sim', config: {
      play: 'gh-table',
      title: 'שלושה שתילים',
      goal: 'גבוה יותר פירושו בריא יותר?',
      scene: tableScene, update: tableUpdate,
      init: { seen: [], at: '', sorted: false },
      hits: SEED_HITS.map((h, i) => ({ ...h, label: `שתיל ${i + 1}` })),
      controls: [{ c: 'sort', label: 'מסדרים לפי גובה', icon: 'scale', primary: true, show: s => s.seen.length === 3 && !s.sorted }],
      readout: s => ({ icon: 'search', label: 'שתילים שנבדקו', value: `${s.seen.length} מתוך 3` }),
      prompt: 'געו בכל שתיל ובדקו אותו מקרוב.',
      say: S1,
      act(s, a, t) {
        if (a.k) {
          if (s.seen.includes(a.k)) return { toast: ['info', t.again] };
          s.seen.push(a.k); s.at = a.k;
          return { toast: ['info', t[a.k], 3000], prompt: s.seen.length === 3 ? 'עכשיו סדרו אותם לפי גובה.' : null };
        }
        if (a.c === 'sort') { s.sorted = true; return { toast: ['hint', t.sorted, 4200], play: 'find', done: true }; }
      },
      hints: { seed: 'געו בשתיל שעוד לא בדקתם.', sort: 'לחצו ״מסדרים לפי גובה״.', thinkSeed: 'במה עוד השתילים שונים, חוץ מגובה?', thinkSort: 'מי הכי גבוה? ומי הכי רענן? זה אותו שתיל?' },
      hint(s) { return s.seen.length === 3 ? [this.hints.sort, 'c:sort', this.hints.thinkSort] : [this.hints.seed, `k:${SEEDS.find(x => !s.seen.includes(x.k)).k}`, this.hints.thinkSeed]; },
      conclusion: 'גובה הוא רק סימן אחד.',
      rememberKey: 'height',
      demo: [{ k: 'tall' }, { toast: /הגבעול דק/, what: 'the tall one is thin' }, { k: 'mid' }, { k: 'low' }, { shot: '02a-cards' }, { c: 'sort' }, { toast: /לא בהכרח/, what: 'tallest is not freshest' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'gh-soil',
      title: 'מה מתחת לאדמה?',
      goal: 'שני עציצים נראים אותו דבר. גם בעומק?',
      scene: soilScene, update: soilUpdate,
      init: { top: [], probed: [], cut: false },
      hits: SOIL_HITS,
      controls: [
        { c: 'probe', type: 'seg', label: 'חיישן לחות לעומק', icon: 'drop', show: s => s.top.length === 2, options: [{ v: 'a', label: 'עציץ א׳' }, { v: 'b', label: 'עציץ ב׳' }] },
        { c: 'cut', label: 'חושפים חתך', icon: 'search', primary: true, show: s => s.probed.length === 2 && !s.cut }
      ],
      readout: s => ({ icon: 'drop', label: 'בדיקות בעומק', value: `${s.probed.length} מתוך 2` }),
      prompt: 'געו באדמה, ואז בדקו בחיישן.',
      say: S2,
      act(s, a, t) {
        if (a.k) { const key = a.k.slice(4); if (s.top.includes(key)) return { toast: ['info', t.again] }; s.top.push(key); return { toast: ['info', t.top, 2400], prompt: s.top.length === 2 ? 'עכשיו בדקו בחיישן את הלחות בעומק.' : null }; }
        if (a.c === 'probe') {
          if (!s.probed.includes(a.v)) s.probed.push(a.v);
          return { toast: ['info', t[POTS[a.v].deep], 2600], prompt: s.probed.length === 2 ? 'מה קורה שם בפנים?' : null };
        }
        if (a.c === 'cut') { s.cut = true; return { toast: ['hint', t.cut, 4400], play: 'find', done: true }; }
      },
      hints: { top: 'געו בפני האדמה בשני העציצים.', probe: 'בחרו עציץ לחיישן הלחות.', cut: 'לחצו ״חושפים חתך״.', thinkTop: 'האם פני האדמה מספרים מה קורה ליד השורשים?', thinkProbe: 'מלמעלה הם נראים לחים. ומה בעומק?', thinkCut: 'החיישן אמר משהו אחר בכל עציץ. איך אפשר לראות את זה?' },
      hint(s) { if (s.top.length < 2) { const next = ['a', 'b'].find(k => !s.top.includes(k)); return [this.hints.top, `k:top-${next}`, this.hints.thinkTop]; } return s.probed.length === 2 ? [this.hints.cut, 'c:cut', this.hints.thinkCut] : [this.hints.probe, 'c:probe', this.hints.thinkProbe]; },
      conclusion: 'רק בעומק רואים מה מקבלים השורשים.',
      rememberKey: 'soil',
      discovery: { id: 'soil', icon: 'drop', text: 'מבחוץ לא תמיד רואים מה הצמח צריך.' },
      paths: [{ name: 'surface can look wet while depth differs', demo: [{ k: 'top-a' }, { k: 'top-b' }, { c: 'probe', v: 'a' }, { toast: /יבש/ }, { c: 'probe', v: 'b' }, { toast: /לח/ }, { c: 'cut' }, { toast: /רק למעלה/ }] }],
      demo: [{ k: 'top-a' }, { k: 'top-b' }, { c: 'probe', v: 'a' }, { toast: /יבש/, what: 'dry at depth' }, { c: 'probe', v: 'b' }, { shot: '03a-probe' }, { c: 'cut' }, { toast: /רק למעלה/, what: 'the cutaway shows it' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'gh-light',
      title: 'שבוע של אור',
      goal: 'מה קורה לשתיל כשאור משתנה?',
      scene: lightScene, update: lightUpdate,
      init: { light: '', day: 0, tried: [], busy: false },
      predict: {
        q: 'שבוע בצל. איך ייראה ב׳?',
        options: [{ v: 'short', label: 'נמוך יותר' }, { v: 'tall', label: 'גבוה ודק', ok: true }, { v: 'same', label: 'כמו א׳' }],
        match: 'ניחשתם נכון! בדקו.',
        miss: 'ניחשתם אחרת. בדקו!'
      },
      controls: [
        { c: 'light', type: 'seg', label: 'כמה אור יקבל ב׳?', icon: 'sun', options: Object.entries(LIGHT).map(([v, label]) => ({ v, label })) },
        { c: 'week', label: 'עוברים 7 ימים', icon: 'clock', primary: true, show: s => !!s.light }
      ],
      readout: s => ({ icon: 'clock', label: 'יום', value: `${s.day} מתוך 7` }),
      prompt: 'בחרו אור לב׳, ותנו לשבוע לעבור.',
      say: S3,
      act(s, a, t) {
        if (a.c === 'light') { s.light = a.v; s.day = 0; return { silent: true, prompt: 'עכשיו תנו לשבוע לעבור.' }; }
        if (a.c === 'week') {
          if (!s.light) return { toast: ['info', t.pick] };
          s.day = 1; return { after: [450, { k: '_day' }], lock: true, silent: true };
        }
        if (a.k === '_day') {
          s.day += 1;
          if (s.day < 7) return { after: [450, { k: '_day' }], lock: true, silent: true };
          if (!s.tried.includes(s.light)) s.tried.push(s.light);
          const done = s.light === 'shade';
          return done ? { toast: ['hint', t[s.light], 4400], play: 'find', done: true } : { toast: ['info', t[s.light], 3600], prompt: t.more };
        }
      },
      hints: { light: 'בחרו מצב אור אחר לב׳.', week: 'לחצו ״עוברים 7 ימים״.', thinkLight: 'ניסיתם רק מצב אחד. מה יקרה באור אחר?', thinkWeek: 'שתיל לא גדל ברגע. מה צריך לחכות?' },
      hint(s) { return s.day === 7 && s.light !== 'shade' ? [this.hints.light, 'c:light', this.hints.thinkLight] : s.light ? [this.hints.week, 'c:week', this.hints.thinkWeek] : [this.hints.light, 'c:light', this.hints.thinkLight]; },
      conclusion: 'בצל השתיל התארך אל האור. גבוה, אבל חלש.',
      rememberKey: 'light',
      discovery: { id: 'light', icon: 'sun', text: 'שתיל שהתארך בצל אינו בריא יותר.' },
      paths: [{ name: 'normal light, then compare shade', demo: [{ c: 'light', v: 'normal' }, { c: 'week' }, { toast: /אותו אור/ }, { c: 'light', v: 'shade' }, { c: 'week' }, { toast: /התארך/ }] }],
      demo: [{ c: 'predict', v: 'short' }, { c: 'light', v: 'shade' }, { c: 'week' }, { wait: 3600 }, { toast: /התארך/, what: 'a week in the shade: tall and thin' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'gh-fair',
      title: 'השוואה הוגנת',
      goal: 'מה גורם לשינוי: אור או מים?',
      scene: fairScene, update: fairUpdate,
      init: { light: 'sun', water: 'normal', day: 0, result: null, tested: [], rest: false },
      controls: [
        { c: 'light', type: 'seg', label: 'אור לב׳', icon: 'sun', options: [{ v: 'sun', label: 'כרגיל' }, { v: 'shade', label: 'צל' }] },
        { c: 'water', type: 'seg', label: 'מים לב׳', icon: 'drop', options: [{ v: 'normal', label: 'כרגיל' }, { v: 'little', label: 'מעט' }] },
        { c: 'run', label: 'בודקים שבוע', icon: 'clock', primary: true },
        { c: 'rest', label: 'מחזירים מים רגילים', icon: 'drop', show: s => s.tested.includes('water') && !s.rest }
      ],
      readout: s => { const n = (s.light === 'shade') + (s.water === 'little'); return { icon: 'scale', label: 'שונה בין העציצים', value: `${n}`, tone: n === 1 ? 'good' : n ? 'warn' : '' }; },
      prompt: 'שנו דבר אחד בב׳, ובדקו שבוע.',
      say: S4,
      act(s, a, t) {
        if (a.c === 'light' || a.c === 'water') { s[a.c] = a.v; s.result = null; s.day = 0; return { silent: true }; }
        if (a.c === 'run') {
          const diff = [s.light === 'shade' && 'light', s.water === 'little' && 'water'].filter(Boolean);
          if (!diff.length) return { toast: ['info', t.none] };
          s.day = 7;
          if (diff.length === 2) { s.result = { b: 'wilt' }; return { toast: ['info', t.two, 4200] }; }
          const v = diff[0]; s.result = { b: v === 'light' ? 'tall' : 'wilt' };
          if (!s.tested.includes(v)) s.tested.push(v);
          return v === 'light' ? { toast: ['hint', t[v], 4000], play: 'find', done: true } : { toast: ['info', t[v], 3200], prompt: t.more };
        }
        if (a.c === 'rest') {
          s.rest = true; s.water = 'normal'; s.light = 'sun'; s.day = 10; s.result = { b: 'rec' };
          return { toast: ['hint', t.rest, 4200], play: 'find', done: true };
        }
      },
      hints: { one: 'שנו רק דבר אחד בב׳, ולחצו ״בודקים שבוע״.', rest: 'לחצו ״מחזירים מים רגילים״.', thinkOne: 'כמה דברים שונים עכשיו בין העציצים? כמה צריכים להיות שונים?', thinkRest: 'ב׳ נבל בלי מים. מה יקרה כשיקבל שוב?' },
      hint(s) { return s.tested.includes('water') && !s.rest ? [this.hints.rest, 'c:rest', this.hints.thinkRest] : [this.hints.one, 'c:run', this.hints.thinkOne]; },
      conclusion: 'דבר אחד בכל פעם, וכך יודעים מה השפיע.',
      rememberKey: 'fair',
      discovery: { id: 'fair', icon: 'scale', text: 'משנים רק דבר אחד, כדי לדעת מה גרם לשינוי.' },
      paths: [
        { name: 'nothing different', demo: [{ c: 'run' }, { toast: /הכול זהה/ }] },
        { name: 'two things at once', demo: [{ c: 'light', v: 'shade' }, { c: 'water', v: 'little' }, { c: 'run' }, { toast: /שני דברים שונים/ }] },
        { name: 'light alone', demo: [{ c: 'light', v: 'shade' }, { c: 'run' }, { toast: /התארך/ }] }
      ],
      demo: [{ c: 'water', v: 'little' }, { c: 'run' }, { toast: /נבל/, what: 'water alone' }, { shot: '05a-wilt' }, { c: 'rest' }, { toast: /התאושש/, what: 'water back, it recovers' }]
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'איך מגדלים צמחים בתחנה בלי שמש ישירה?',
      scene: uid => craftScene(uid, 'shared/space-station', { label: 'תחנת החלל מעל כדור הארץ', w: 330, y: 140 }),
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למתקני הגידול של NASA…',
      story: 'בתחנה אין שמש ישירה, והמים לא זורמים למטה כמו בגינה. איך הצמחים מקבלים אור ומים?',
      console: { kind: 'sim', play: 'gh-space', title: 'תא הגידול',
        scene: chamberScene, update: chamberUpdate,
        init: { seen: [] },
        hits: CHAMBER_HITS,
        readout: s => ({ icon: 'search', label: 'נבדקו בתא', value: `${s.seen.length} מתוך 3` }),
        prompt: 'גלו בתא: אור, מים ומעקב.',
        say: S5,
        act(s, a, t) {
          if (!a.k) return {};
          if (s.seen.includes(a.k)) return { toast: ['info', t.again] };
          s.seen.push(a.k);
          return s.seen.length === 3 ? { toast: ['hint', t[a.k], 4200], play: 'find', done: true } : { toast: ['info', t[a.k], 3200] };
        },
        hints: { look: 'געו בחלק של התא שעוד לא בדקתם.', thinkLook: 'מה שתיל צריך? מה מהם יש בתא?' },
        hint(s) { const next = ['led', 'water', 'cam'].find(x => !s.seen.includes(x)); return [this.hints.look, `k:${next}`, this.hints.thinkLook]; },
        paths: [{ name: 'the same part twice', demo: [{ k: 'led' }, { wait: 300 }, { k: 'led' }, { toast: /כבר בדקתם/ }] }],
        demo: [{ k: 'led' }, { toast: /LED/, what: 'lamps instead of the sun' }, { k: 'water' }, { toast: /טיפה/, what: 'water makes a ball' }, { k: 'cam' }, { toast: /לעקוב/, what: 'followed from Earth' }] },
      where: 'ב־Veggie יש מנורות LED וכריות שתילה עם פתילים למים. במתקן APH יש חיישנים ומצלמות.',
      trueTag: 'טכנולוגיה אמיתית של NASA',
      trueStory: 'ב־Veggie מנורות LED מאירות את הצמחים, ופתילים מעבירים מים לכריות השתילה ולשורשים. במתקן APH יש חיישנים ומצלמות שעוקבים אחרי תנאי הגידול.',
      source: 'מקורות: NASA — Growing Plants in Space; Plant Biology Hardware',
      promptBridge: 'התאימו לכל צורך בחממה את הפתרון שעוזר בתחנה.',
      bridgeQ: 'איך דואגים לאור, למים ולמעקב אחר צמחים בתחנה?',
      earthHead: 'בחממה', earthHeadIcon: 'search',
      spaceHead: 'בתחנה',
      pairs: [
        { id: 'lamp', earth: 'בדיקת אור וצל', earthIcon: 'sun', space: 'מנורות LED מעל הצמחים', spaceIcon: 'gauge', why: 'מנורות ה־LED מספקות אור מתאים גם בלי שמש ישירה.' },
        { id: 'water', earth: 'בדיקת לחות ליד השורשים', earthIcon: 'drop', space: 'כריות שתילה ופתילים למים', spaceIcon: 'drop', why: 'הפתילים מעבירים מים אל כריות השתילה והשורשים.' },
        { id: 'monitor', earth: 'מעקב אחרי תנאי הגידול', earthIcon: 'search', space: 'חיישנים ותצלומים במתקן APH', spaceIcon: 'satellite', why: 'החיישנים והמצלמות עוזרים לעקוב אחרי תנאי הגידול לאורך זמן.' }
      ],
      decoys: [{ space: 'השקיה מלמעלה, כמו בגינה', spaceIcon: 'drop', why: 'בחלל המים לא נשפכים מלמעלה; הפתילים מעבירים אותם לשורשים.' }],
      sparkTitle: 'ומה עם מיכל?',
      spark: 'איך אפשר לדעת שהמים מגיעים לשורשים ושאור הצמחים מתאים להם?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל מספקים אור ומים באופן מבוקר ועוקבים אחרי הצמחים.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'ממבט אחד קשה לדעת מה שתיל צריך.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'למדריכה, למיכל ולחברים.' },
        { icon: 'search', label: 'מה מקשה?', text: 'החממה לא אחידה, והתנאים משתנים.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'לדעת את התנאים של כל שתיל, לאורך זמן.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'מה הייתם בודקים בחממה לפני שמחליטים איך לטפל בשתיל?',
      ask: ['איפה בחממה הכי חם בצהריים?', 'האם כל השתילים מקבלים אותם מים?', 'המדחום ליד הדלת מתאר את כל החממה?'],
      hint: 'הסבירו לחבר: למה הגבוה לא בהכרח הבריא?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

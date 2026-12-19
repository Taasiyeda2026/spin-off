// מרחב חקר: תאורה חסכונית. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/reuse-lights.html (״תאורה חסכונית״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · מד אור במסדרון (אותן מנורות, לא אותו אור) · שמש, ענן וערב (השעה לבדה לא מספרת) ·
// מסדרון ריק (ריק עכשיו אינו ״לא צריך אור״) · שני אזורים ומד אנרגיה (מתאימים את האור לתנאים) · אור בתחנת החלל · סיכום.
// הילדים לא נוגעים במערכת החשמל: כל שינוי של מנורה כאן הוא הדמיה.
import { initTheme, SPOTS, hallScene, hallUpdate, SKY, skyScene, skyUpdate, MOMENTS, sideScene, sideUpdate, LEVEL, ZONES, enough, energy, zoneScene, zoneUpdate, MODES, STATION_HITS, stationScene, stationUpdate } from '../../art/reuse-lights.js';
import { craftScene } from '../../space/art.js';

initTheme();

const S1 = {
  window: 'ליד החלונות: הרבה אור.',
  middle: 'באמצע: פחות.',
  corner: 'בפנייה: מעט אור, אף שהמנורות דולקות.',
  again: 'כאן כבר מדדתם.'
};
const S2 = {
  sun: '10:00 בשמש: הרבה אור מהחלון.',
  cloud: 'אותה שעה, עם ענן: פחות אור.',
  evening: 'בערב: מעט אור מבחוץ.',
  more: 'נסו מצב אחר.'
};
const S3 = {
  m1: 'קבוצה נכנסה, פתאום!',
  m2: 'שוב ריק.',
  m3: 'איש צוות עובר.',
  done: 'ריק לרגע, ואז מגיעים אנשים.'
};
const S4 = {
  dark: 'חשוך מדי! זה לא בטוח.',
  good: 'מספיק אור בשני האזורים, ופחות חשמל.',
  waste: 'מספיק אור, אבל אפשר פחות חשמל.',
  cloud: 'הגיע ענן: ליד החלונות כבר חשוך. מה שהתאים בשמש, לא מתאים עכשיו.',
  first: 'קודם מצאו מצב שבו יש מספיק אור בשני האזורים, בפחות חשמל.'
};
const S5 = {
  work: 'אור לבן וחזק לעבודה.',
  evening: 'אור חם ועמום, לפני שינה.',
  sleep: 'אור עמום מאוד בזמן שינה.',
  solar: 'כל החשמל בתחנה מגיע מלוחות סולאריים.'
};

export default {
  id: 'reuse-lights',
  layout: 'ref',
  stageNames: ['המשימה', 'אור מבחוץ', 'ריק עכשיו?', 'שני אזורים', 'שדר מהחלל', 'האתגר נחשף'],
  domain: 'reuse',
  domainName: 'חיסכון במשאבים',
  title: 'תאורה חסכונית',
  article: 'reuse-lights.html',
  domainHub: 'challenge-reuse.html',
  sourceUrl: 'https://www.nasa.gov/humans-in-space/seven-ways-astronauts-improve-sleep/',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: '../../images/challenges/reuse/lights.png',
      from: 'שדר מהמסדרון',
      quote: '״כל האורות דולקים, אבל כאן עדיין חשוך?״',
      lines: ['איתן עומד בפנייה למסדרון הצדדי.', 'המנהלת רוצה לחסוך בחשמל, בלי לפגוע באף אחד.'],
      mission: 'גלו: איפה ומתי באמת צריך אור?',
      cta: 'נכנסים למסדרון'
    } }, { mechanic: 'sim', config: {
      play: 'rl-hall',
      title: 'אותן מנורות?',
      goal: 'בכל מקום יש אותו אור?',
      scene: hallScene, update: hallUpdate,
      init: { seen: [], at: '' },
      hits: SPOTS.map(({ k, area, label }) => ({ k, area, label })),
      readout: s => ({ icon: 'search', label: 'מקומות שנמדדו', value: `${s.seen.length} מתוך 3` }),
      prompt: 'געו בשלושה מקומות ומדדו את האור.',
      say: S1,
      act(s, a, t) {
        if (!a.k) return {};
        if (s.seen.includes(a.k)) return { toast: ['info', t.again] };
        s.seen.push(a.k); s.at = a.k;
        return s.seen.length === 3 ? { toast: ['hint', t[a.k], 4000], play: 'find', done: true } : { toast: ['info', t[a.k], 2800] };
      },
      hints: { spot: 'געו במקום שעוד לא מדדתם.', thinkSpot: 'איפה אור השמש לא מגיע?' },
      hint(s) { return [this.hints.spot, `k:${SPOTS.find(x => !s.seen.includes(x.k)).k}`, this.hints.thinkSpot]; },
      conclusion: 'אותן מנורות דולקות, אבל כמות האור שונה.',
      rememberKey: 'spots',
      discovery: { id: 'spots', icon: 'sun', text: 'אותן מנורות לא נותנות אותו אור בכל פינה.' },
      demo: [{ k: 'window' }, { toast: /הרבה אור/, what: 'bright by the windows' }, { k: 'middle' }, { k: 'corner' }, { toast: /מעט אור/, what: 'dark in the side corner' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'rl-sky',
      title: 'השמש היא לא שעון',
      goal: 'באותה שעה, אותו אור?',
      scene: skyScene, update: skyUpdate,
      init: { sky: 'sun', tried: ['sun'] },
      predict: {
        q: 'בשעה 10 בבוקר יש תמיד אותו אור ליד החלון?',
        options: [{ v: 'yes', label: 'כן, זו אותה שעה' }, { v: 'no', label: 'לא בטוח', ok: true }],
        match: 'ניחשתם נכון! בדקו.',
        miss: 'ניחשתם אחרת. בדקו!'
      },
      controls: [{ c: 'sky', type: 'seg', label: 'מה בחוץ?', icon: 'sun', options: Object.entries(SKY).map(([v, x]) => ({ v, label: x.label })) }],
      readout: s => ({ icon: 'sun', label: 'מצבים שנבדקו', value: `${s.tried.length} מתוך 3` }),
      prompt: 'בדקו את חיישן האור בכל מצב.',
      say: S2,
      act(s, a, t) {
        if (a.c !== 'sky') return {};
        s.sky = a.v; if (!s.tried.includes(a.v)) s.tried.push(a.v);
        return s.tried.length === 3 ? { toast: ['hint', t[a.v], 4000], play: 'find', done: true } : { toast: ['info', t[a.v], 2800], prompt: t.more };
      },
      hints: { sky: 'בחרו מצב שעוד לא בדקתם.', thinkSky: 'מה יכול להסתיר את השמש באמצע היום?' },
      hint() { return [this.hints.sky, 'c:sky', this.hints.thinkSky]; },
      conclusion: 'ענן משנה את האור גם כשהשעה זהה.',
      rememberKey: 'daylight',
      discovery: { id: 'daylight', icon: 'clock', text: 'השעה לבדה לא מספרת כמה אור יש.' },
      demo: [{ c: 'predict', v: 'yes' }, { c: 'sky', v: 'cloud' }, { toast: /ענן/, what: 'a cloud at the same hour' }, { c: 'sky', v: 'evening' }, { toast: /בערב/, what: 'the evening' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'rl-side',
      title: 'ריק עכשיו?',
      goal: 'מסדרון ריק לא צריך אור?',
      scene: sideScene, update: sideUpdate,
      init: { i: 0 },
      predict: {
        q: 'המסדרון ריק. אפשר לוותר על האור?',
        options: [{ v: 'yes', label: 'כן, אין אף אחד' }, { v: 'wait', label: 'לא בטוח', ok: true }],
        match: 'ניחשתם נכון! בדקו.',
        miss: 'ניחשתם אחרת. בדקו!'
      },
      controls: [{ c: 'next', label: 'הרגע הבא', icon: 'clock', primary: true, show: s => s.i < MOMENTS.length - 1 }],
      readout: s => ({ icon: 'person', label: 'ברגע הזה', value: MOMENTS[s.i].who.length ? `${MOMENTS[s.i].who.length} אנשים` : 'ריק' }),
      prompt: 'עברו בין הרגעים. מה רושם החיישן?',
      say: S3,
      act(s, a, t) {
        if (a.c !== 'next') return {};
        s.i += 1;
        return s.i === MOMENTS.length - 1 ? { toast: ['hint', t.done, 4000], play: 'find', done: true } : { toast: ['info', t[`m${s.i}`], 2600] };
      },
      hints: { next: 'לחצו ״הרגע הבא״.', thinkNext: 'מה יקרה בעוד דקה?' },
      hint() { return [this.hints.next, 'c:next', this.hints.thinkNext]; },
      conclusion: 'מעברים חייבים להישאר בטוחים, גם לרגע ריק.',
      rememberKey: 'empty',
      discovery: { id: 'empty', icon: 'person', text: '״אין כרגע אנשים״ אינו ״לא צריך אור״.' },
      demo: [{ c: 'predict', v: 'yes' }, { c: 'next' }, { toast: /נכנסה/, what: 'a group comes in' }, { c: 'next' }, { c: 'next' }, { toast: /מגיעים אנשים/, what: 'empty only for a moment' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'rl-zone',
      title: 'מספיק אור, פחות חשמל',
      goal: 'אפשר לחסוך בלי להחשיך?',
      scene: zoneScene, update: zoneUpdate,
      init: { win: 'full', side: 'full', sky: 'sun', found: false },
      controls: [
        { c: 'win', type: 'seg', label: 'מנורה ליד החלונות', icon: 'sun', options: Object.entries(LEVEL).map(([v, l]) => ({ v, label: l.label })) },
        { c: 'side', type: 'seg', label: 'מנורה בפנייה', icon: 'bolt', options: Object.entries(LEVEL).map(([v, l]) => ({ v, label: l.label })) },
        { c: 'cloud', label: 'ומה אם יגיע ענן?', icon: 'cloud', primary: true, show: s => s.found && s.sky === 'sun' }
      ],
      readout: s => ({ icon: 'bolt', label: 'חשמל למנורות', value: `${energy(s)} מתוך 4`, tone: energy(s) < 4 ? 'good' : '' }),
      prompt: 'שנו את המנורות. השאירו מספיק אור בכל אזור.',
      say: S4,
      act(s, a, t) {
        if (a.c === 'win' || a.c === 'side') {
          s[a.c] = a.v;
          const ok = Object.keys(ZONES).every(z => enough(z, s));
          if (!ok) return { toast: ['info', t.dark, 2600] };
          if (energy(s) < 4) { s.found = true; return { toast: ['info', t.good, 3000], prompt: s.sky === 'sun' ? 'ומה אם השמש תיעלם?' : null }; }
          return { toast: ['info', t.waste, 2600] };
        }
        if (a.c === 'cloud') {
          s.sky = 'cloud';
          return { toast: ['hint', enough('win', s) ? t.good : t.cloud, 4600], play: 'find', done: true };
        }
      },
      hints: { win: 'הנמיכו את המנורה ליד החלונות.', cloud: 'לחצו ״ומה אם יגיע ענן?״.', thinkWin: 'איפה השמש כבר עוזרת להאיר?', thinkCloud: 'האם השמש תמיד שם?' },
      hint(s) { return s.found ? [this.hints.cloud, 'c:cloud', this.hints.thinkCloud] : [this.hints.win, 'c:win', this.hints.thinkWin]; },
      conclusion: 'החיסכון תלוי בתנאים, ולכן הם צריכים להיבדק שוב ושוב.',
      rememberKey: 'adapt',
      discovery: { id: 'adapt', icon: 'bolt', text: 'חוסכים כשמתאימים את האור לתנאים, לא כשמחשיכים.' },
      paths: [
         { name: 'too dark in the side corner', demo: [{ c: 'side', v: 'low' }, { toast: /חשוך מדי/ }] },
         { name: 'cloud reveals that the sunny setting is no longer enough', demo: [{ c: 'win', v: 'low' }, { toast: /מספיק אור/ }, { c: 'cloud' }, { toast: /הגיע ענן/ }] }
       ],
      demo: [{ c: 'win', v: 'low' }, { toast: /פחות חשמל/, what: 'less energy, still enough light' }, { shot: '04a-zones' }, { c: 'cloud' }, { toast: /ענן/, what: 'a cloud changes it' }]
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בתחנת החלל מתאימים את האור.',
      scene: uid => craftScene(uid, 'shared/space-station', { label: 'תחנת החלל מעל כדור הארץ', w: 330, y: 140 }),
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למודול העבודה…',
      story: 'בתחנה אין יום ולילה רגילים. איך יודעים כמה אור צריך?',
      console: { kind: 'sim', play: 'rl-station', title: 'תאורה בתחנה',
        scene: stationScene, update: stationUpdate,
        init: { mode: 'work', tried: ['work'], solar: false },
        hits: STATION_HITS,
        controls: [{ c: 'mode', type: 'seg', label: 'מה עושים עכשיו?', icon: 'clock', options: Object.entries(MODES).map(([v, m]) => ({ v, label: m.label })) }],
        prompt: 'בחרו פעילות, וגעו בחלון.',
        say: S5,
        act(s, a, t) {
          if (a.c === 'mode') { s.mode = a.v; if (!s.tried.includes(a.v)) s.tried.push(a.v); }
          if (a.k === 'solar') s.solar = true;
          const done = s.tried.length === 3 && s.solar;
          const say = a.k === 'solar' ? t.solar : t[s.mode];
          return done ? { toast: ['hint', say, 4200], play: 'find', done: true } : { toast: ['info', say, 3000] };
        },
        hints: { mode: 'בחרו פעילות אחרת.', solar: 'געו בחלון שמשמאל.', thinkMode: 'איזה אור מתאים לפני שינה?', thinkSolar: 'מאיפה מגיע החשמל בתחנה?' },
        hint(s) { return s.tried.length < 3 ? [this.hints.mode, 'c:mode', this.hints.thinkMode] : [this.hints.solar, 'k:solar', this.hints.thinkSolar]; },
        demo: [{ c: 'mode', v: 'evening' }, { toast: /לפני שינה/, what: 'warm light before sleep' }, { c: 'mode', v: 'sleep' }, { k: 'solar' }, { toast: /סולאריים/, what: 'power from the sun' }] },
      where: 'בתחנה מתאימים את האור לשעה ולמשימה.',
      trueTag: 'זה קורה באמת',
      trueStory: 'בתחנת החלל הוחלפו המנורות במנורות LED. הצוות משנה את העוצמה והצבע: אור חזק לעבודה, ואור חם ועמום לפני שינה. החשמל מגיע מהלוחות הסולאריים.',
      source: 'מקור: NASA, שבע דרכים לשינה טובה בחלל',
      promptBridge: 'מצאו לכל דבר מהמסדרון תאום בתחנה.',
      bridgeQ: 'המסדרון והתחנה: אותה חידה',
      earthHead: 'במסדרון', earthHeadIcon: 'search',
      spaceHead: 'בתחנה',
      pairs: [
        { id: 'adapt', earth: 'פחות אור ליד חלון שטוף שמש', earthIcon: 'sun', space: 'אור חם ועמום לפני שינה', spaceIcon: 'clock', why: 'בשני המקומות האור מותאם למצב, לא קבוע.' },
        { id: 'power', earth: 'מד חשמל למנורות', earthIcon: 'bolt', space: 'חשמל מלוחות סולאריים', spaceIcon: 'satellite', why: 'בודקים כמה אנרגיה האור צורך.' }
      ],
      decoys: [{ space: 'מכבים את כל האורות כדי לחסוך', spaceIcon: 'x', why: 'המטרה היא אור מתאים, לא חושך.' }],
      sparkTitle: 'ומה עם איתן?',
      spark: 'מה המנהלת צריכה לדעת על כל קטע במסדרון?',
      rememberKey: 'space'
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אותה תאורה לא מתאימה לכל מקום ולכל רגע.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'למנהלת, לאיתן ולכל מי שעובר במסדרון.' },
        { icon: 'search', label: 'מה ראינו?', text: 'האור משתנה בין פינות, עם עננים ועם השעה.' },
        { icon: 'question', label: 'מה עדיין השערה?', text: 'מתי בדיוק אנשים נכנסים לכל קטע.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'איזה מידע הייתם אוספים כדי להחליט איפה ומתי צריך אור במסדרון?',
      ask: ['אילו אזורים צריך לבדוק בנפרד?', 'מה ההבדל בין ״אין כרגע אנשים״ ל״לא צריך אור״?', 'איך נדע שהחיסכון לא פוגע בבטיחות?'],
      hint: 'הסבירו לחבר: למה לא כדאי פשוט לכבות כמה שיותר?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

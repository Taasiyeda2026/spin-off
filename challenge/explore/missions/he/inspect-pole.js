// מרחב חקר: בדיקת עמוד חשמל. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/inspect-pole.html (״בדיקת עמוד חשמל״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · אותו רכיב בשעות אחרות (אור) · שלוש נקודות על המדרכה (צד וענפים) · מה חשוב? · שדר מהחלל (ברק השמש על המים) · האתגר נחשף.
import { streetScene, streetUpdate, PARTS, sidesScene, sidesUpdate, SIDES, callScene, callUpdate, glintScene, glintUpdate } from '../../art/inspect-pole.js';
import { stationScene } from '../../space/art.js';

const S1 = {
  dark: 'בבוקר הרכיב הימני נראה כהה מהאחרים.',
  noon: 'בצהריים הוא נראה כמו האחרים.',
  bright: 'הפתעה! עכשיו הוא מבריק! הרכיב לא השתנה. האור הגיע מצד אחר.',
  others: 'גם הרכיבים האחרים מבריקים באור הזה.',
  word: { dark: 'נראה כהה', bright: 'מבריק!' },
  miss: { order: 'קודם הסתכלו על הרכיב הימני.' }
};
const S2 = {
  prompt: 'אסור להתקרב לעמוד. צלמו מכל נקודה על המדרכה.',
  snap: SIDES,
  surprise: 'שלוש תמונות, שלושה מראות שונים! בלי לרשום מאיפה צולמו, לא נדע מה רואים.',
  move: 'עברו לנקודה אחרת וצלמו שוב.',
  miss: { same: 'כבר צילמתם מכאן.' }
};
const S3 = {
  prompt: 'לוויין מצלם אגם. הזיזו אותו וצלמו.',
  dark: 'מכאן האגם נראה כהה.',
  bright: 'הפתעה! אותו אגם, ועכשיו הוא בוהק כמו מראה!',
  miss: { same: 'צלמו מזווית אחרת.' }
};

export default {
  id: 'inspect-pole',
  domain: 'inspect',
  domainName: 'בדיקת מקומות',
  title: 'בדיקת עמוד חשמל',
  article: 'inspect-pole.html',
  domainHub: 'challenge-inspect.html',
  sourceUrl: 'https://science.nasa.gov/earth/earth-observatory/the-science-of-sunglint-84333/',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/inspect-pole/scene.webp', imageSmall: 'assets/inspect-pole/scene-640.webp',
      from: 'שדר מהרחוב',
      quote: '״החלק הזה תמיד היה ככה?״',
      lines: ['רכיב בראש העמוד נראה שונה.', 'אסור להתקרב. רק להסתכל מרחוק.'],
      mission: 'המשימה שלכם: לגלות מה מקשה לראות דבר גבוה ורחוק.',
      cta: 'עומדים על המדרכה'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'pole-light',
      title: 'אותו רכיב, שעה אחרת',
      goal: 'הרכיב השתנה, או רק האור?',
      scene: streetScene, update: streetUpdate,
      init: { t: 0, looked: false, others: false, said: '' },
      hits: [
        { k: 'p2', area: PARTS.p2, label: 'הרכיב הימני בראש העמוד' },
        { k: 'p0', area: PARTS.p0, label: 'הרכיב השמאלי בראש העמוד', show: s => s.t === 2 },
        { k: 'p1', area: PARTS.p1, label: 'הרכיב האמצעי בראש העמוד', show: s => s.t === 2 }
      ],
      controls: [{ c: 't', type: 'seg', label: 'שעה', icon: 'clock', options: [{ v: 0, label: 'בוקר' }, { v: 1, label: 'צהריים' }, { v: 2, label: 'ערב' }], off: s => !s.looked }],
      prompt: 'איזה רכיב נראה שונה? געו בו.',
      coach: 'k:p2',
      say: S1,
      act(s, a, t) {
        if (a.k === 'p2') {
          if (s.t === 0) { s.looked = true; s.said = t.word.dark; return { toast: ['info', t.dark], prompt: 'חוזרים מאוחר יותר. שנו את השעה.', coach: 'c:t' }; }
          return {};
        }
        if (a.c === 't') {
          s.t = a.v;
          if (a.v === 2) { s.said = t.word.bright; return { toast: ['hint', t.bright, 4000], prompt: 'ומה עם הרכיבים האחרים? געו באחד.', coach: 'k:p1', play: 'find' }; }
          s.said = ''; return a.v === 1 ? { toast: ['info', t.noon] } : {};
        }
        if (a.k === 'p0' || a.k === 'p1') { s.others = true; return { toast: ['good', t.others], done: true, play: 'find' }; }
      },
      hints: { look: 'געו ברכיב הימני בראש העמוד.', time: 'בחרו ״ערב״.', other: 'געו ברכיב אחר.' },
      hint(s) { const H = this.hints; return !s.looked ? [H.look, 'k:p2'] : s.t < 2 ? [H.time, 'c:t'] : [H.other, 'k:p1']; },
      conclusion: 'האור והשעה משנים את המראה. צריך לרשום מתי הסתכלו.',
      rememberKey: 'light',
      discovery: { id: 'light', icon: 'sun', text: 'אותו רכיב נראה אחרת בכל שעה, בגלל האור.' },
      demo: [{ k: 'p2' }, { c: 't', v: 1 }, { c: 't', v: 2 }, { toast: /הפתעה/, what: 'the same part shines in the evening' }, { shot: '02a-evening' }, { k: 'p1' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'pole-sides',
      title: 'מאיפה מצלמים?',
      goal: 'כל נקודה מראה את אותו דבר?',
      scene: sidesScene, update: sidesUpdate,
      init: { spot: 0, shots: [], flash: false },
      controls: [
        { c: 'spot', type: 'seg', label: 'נקודה על המדרכה', icon: 'person', options: [{ v: 0, label: '1' }, { v: 1, label: '2' }, { v: 2, label: '3' }] },
        { c: 'snap', label: 'מצלמים', icon: 'search', primary: true }
      ],
      readout: s => ({ icon: 'search', label: 'תמונות', value: `${s.shots.length} מתוך 3` }),
      prompt: S2.prompt,
      coach: 'c:snap',
      say: S2,
      act(s, a, t) {
        if (a.c === 'spot') { s.spot = a.v; return { coach: s.shots.includes(a.v) ? null : 'c:snap' }; }
        if (a.c === 'snap') {
          if (s.shots.includes(s.spot)) return { toast: ['info', t.miss.same] };
          s.shots.push(s.spot);
          const done = s.shots.length === 3;
          s.flash = !done;
          return { toast: done ? ['hint', t.surprise, 4200] : ['info', t.snap[s.spot], 2600], prompt: done ? null : t.move, coach: done ? null : 'c:spot', after: done ? null : [300, { c: '_flash' }], done };
        }
        if (a.c === '_flash') { s.flash = false; return { silent: true }; }
      },
      hints: { snap: 'לחצו ״מצלמים״.', move: 'בחרו נקודה שעוד לא צילמתם ממנה.' },
      hint(s) { return s.shots.includes(s.spot) ? [this.hints.move, 'c:spot'] : [this.hints.snap, 'c:snap']; },
      conclusion: 'מכל נקודה רואים משהו אחר. צריך לתעד מאיפה צילמו.',
      rememberKey: 'sides',
      discovery: { id: 'sides', icon: 'search', text: 'תמונה מועילה רק כשיודעים מאיפה ומתי צולמה.' },
      demo: [{ c: 'snap' }, { c: 'snap' }, { toast: /כבר/, what: 'same spot twice' }, { c: 'spot', v: 1 }, { c: 'snap' }, { shot: '03a-two' }, { c: 'spot', v: 2 }, { c: 'snap' }, { toast: /שלוש תמונות/, what: 'three different views' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה מספרים למוקד?',
      goal: 'מה יעזור לאנשי המקצוע?',
      scene: callScene, update: callUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'vague', label: '״משהו מוזר למעלה״', result: 'מהיר. אבל המוקד לא יודע איזה רכיב ובאיזה צד.', effect: 'vague', icon: 'question' },
        { id: 'full', label: 'מקום, שעה וצד', result: 'ברור הרבה יותר. אבל צריך לשים לב ולזכור פרטים.', effect: 'full', icon: 'clock' }
      ],
      conclusion: 'אנשי המקצוע צריכים לדעת איפה, מתי ומאיזה צד ראו, בלי שאף אחד יתקרב.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'דיווח עוזר כשהוא מספר מקום, שעה וצד, ממרחק בטוח.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם מהחלל, האור משנה את התמונה.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים ללוויין צילום…',
      story: 'לוויינים מצלמים את כדור הארץ מגובה רב, ממרחק עצום.',
      console: { kind: 'sim', play: 'pole-glint', title: 'מצלמת הלוויין',
        scene: glintScene, update: glintUpdate,
        init: { pos: 0, seen: [] },
        controls: [
          { c: 'pos', type: 'seg', label: 'מיקום הלוויין', icon: 'satellite', options: [{ v: 0, label: 'שמאל' }, { v: 1, label: 'מעל' }, { v: 2, label: 'ימין' }] },
          { c: 'snap', label: 'מצלמים', icon: 'search', primary: true }
        ],
        prompt: S3.prompt, coach: 'c:snap',
        say: S3,
        act(s, a, t) {
          if (a.c === 'pos') { s.pos = a.v; return { coach: 'c:snap' }; }
          if (a.c === 'snap') {
            if (s.seen.includes(s.pos)) return { toast: ['info', t.miss.same] };
            s.seen.push(s.pos);
            if (s.pos === 2) return s.seen.length > 1 ? { toast: ['hint', t.bright, 3800], done: true, play: 'find' } : { toast: ['info', t.bright] };
            return { toast: ['info', t.dark], coach: 'c:pos' };
          }
        },
        hints: { snap: 'צלמו, הזיזו את הלוויין וצלמו שוב.', right: 'בחרו ״ימין״ וצלמו.' },
        hint(s) { return s.seen.length ? [this.hints.right, 'c:pos'] : [this.hints.snap, 'c:snap']; },
        demo: [{ c: 'snap' }, { c: 'pos', v: 2 }, { c: 'snap' }, { toast: /אותו אגם/, what: 'the same lake shines from another angle' }] },
      where: 'אותו אגם נראה כהה או בוהק, לפי הזווית.',
      trueTag: 'זה קורה באמת',
      trueStory: 'בתמונות לוויין, מים יכולים להיראות כהים או בוהקים. זה תלוי בזווית בין השמש, המים והמצלמה. מדעני NASA רושמים את זווית הצילום כדי לא לטעות.',
      source: 'מקור: NASA Earth Observatory, המדע של ברק השמש',
      promptBridge: 'מה דומה? געו בכל דבר מהרחוב.',
      bridgeQ: 'העמוד והחלל: אותה חידה',
      earthHead: 'ברחוב', earthHeadIcon: 'search',
      spaceHead: 'בלוויין',
      pairs: [
        { id: 'shine', earth: 'הרכיב שהבריק בערב', earthIcon: 'sun', space: 'האגם שבהק בזווית אחרת', spaceIcon: 'satellite', why: 'האור והזווית משנים את המראה.' },
        { id: 'note', earth: 'מאיפה ומתי צילמנו', earthIcon: 'clock', space: 'זווית הצילום של הלוויין', spaceIcon: 'search', why: 'בלי לדעת איך צולם, קשה להשוות.' }
      ],
      sparkTitle: 'ומה עם מאיה?',
      spark: 'בחלל רושמים את הזווית ואת השעה. מה תרצו לדעת לפני שמדווחים?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם מהחלל, אותו מקום נראה אחרת לפי האור והזווית.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אנשי המקצוע צריכים מידע ברור על רכיב גבוה ורחוק, בלי שאף אחד יתקרב לעמוד.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'למאיה, לאבא שלה ולמוקד.' },
        { icon: 'search', label: 'מה מקשה?', text: 'גובה, אור משתנה, ענפים וזווית.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'לדעת איפה, מתי ומאיזה צד.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה הרכיב הבריק דווקא בערב?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

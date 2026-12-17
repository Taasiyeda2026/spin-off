// מרחב חקר: בדיקת עמוד חשמל. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/inspect-pole.html (״בדיקת עמוד חשמל״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · אותו רכיב בשעות אחרות (אור) · שלוש נקודות על המדרכה (צד וענפים) · מה חשוב? · שדר מהחלל (ברק השמש על המים) · האתגר נחשף.
import { streetScene, streetUpdate, PARTS, sidesScene, sidesUpdate, SIDES, callScene, callUpdate, glintScene, glintUpdate } from '../../art/inspect-pole.js';
import { craftScene } from '../../space/art.js';

const S1 = {
  dark: 'בבוקר הימני כהה מהשכנים.',
  same: 'נראה כמו השכנים.',
  later: 'מה יקרה כשהשמש תזוז?',
  noon: 'בצהריים: כמו האחרים.',
  bright: 'הפתעה! בערב כולם מבריקים.',
  ask: 'ומה עם הרכיב הימני?',
  end: 'בבוקר כהה, בערב מבריק כמו השכנים. השתנה, או רק האור? מכאן אי אפשר לדעת!',
  word: { dark: 'כהה מהשכנים', same: 'כמו השכנים', bright: 'מבריק!' }
};
const S2 = {
  snap: SIDES,
  surprise: 'שלוש תמונות, שלושה מראות! בלי לרשום מאיפה, לא נדע מה רואים.',
  move: 'עברו לנקודה אחרת.',
  miss: { same: 'כבר צילמתם מכאן.' }
};
const S3 = {
  dark: 'מכאן האגם נראה כהה.',
  bright: 'הפתעה! עכשיו האגם בוהק כמו מראה!',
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
      quote: 'מאיה: ״החלק הזה תמיד היה ככה?״',
      lines: ['רכיב בראש העמוד נראה שונה.', 'אסור להתקרב. רק להסתכל מרחוק.'],
      mission: 'המשימה: לגלות מה מקשה לראות דבר גבוה ורחוק.',
      cta: 'עומדים על המדרכה'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'pole-light',
      title: 'אותו רכיב, שעה אחרת',
      goal: 'הרכיב השתנה, או רק האור?',
      scene: streetScene, update: streetUpdate,
      init: { t: 0, looked: false, eve: false, said: '' },
      predict: {
        q: 'בערב, איך ייראה הרכיב הימני?',
        options: [{ v: 'dark', label: 'עדיין כהה' }, { v: 'like', label: 'כמו השכנים שלו', ok: true }],
        match: 'ניחשתם נכון! ובבוקר?'
      },
      hits: [
        { k: 'p0', area: PARTS.p0, label: 'הרכיב השמאלי' },
        { k: 'p1', area: PARTS.p1, label: 'הרכיב האמצעי' },
        { k: 'p2', area: PARTS.p2, label: 'הרכיב הימני' }
      ],
      controls: [{ c: 't', type: 'seg', label: 'שעה', icon: 'clock', options: [{ v: 0, label: 'בוקר' }, { v: 1, label: 'צהריים' }, { v: 2, label: 'ערב' }], off: s => !s.looked }],
      prompt: 'השוו את הרכיבים. געו בהם.',
      say: S1,
      act(s, a, t) {
        if (a.k === 'p0' || a.k === 'p1') { s.said = s.t === 2 ? t.word.bright : t.word.same; return { toast: ['info', t.same] }; }
        if (a.k === 'p2') {
          if (s.t === 0) { s.looked = true; s.said = t.word.dark; return { toast: ['info', t.dark], prompt: t.later }; }
          if (s.t === 1) { s.said = t.word.same; return { toast: ['info', t.noon] }; }
          s.said = t.word.bright; return { toast: ['hint', t.end, 5000], done: true, play: 'find' };
        }
        if (a.c === 't') {
          s.t = a.v; s.said = '';
          if (a.v === 2) { s.eve = true; return { toast: ['hint', t.bright, 4000], prompt: t.ask, play: 'find' }; }
          return a.v === 1 ? { toast: ['info', t.noon] } : {};
        }
      },
      hints: { look: 'געו ברכיב הימני בראש העמוד.', time: 'בחרו ״ערב״.', other: 'געו ברכיב הימני, והשוו לשכנים.' ,
        think: { look: 'השוו את שלושת הרכיבים. אחד מהם נראה אחרת?', time: 'מה יקרה לרכיבים כשהשמש תזוז לצד השני?', other: 'בערב כולם מבריקים. ומה עם הרכיב שהיה כהה בבוקר?' } },
      hint(s) { const k = !s.looked ? 'look' : s.t < 2 ? 'time' : 'other'; return [this.hints[k], { look: 'k:p2', time: 'c:t', other: 'k:p2' }[k], this.hints.think[k]]; },
      conclusion: 'האור משנה את המראה, אז מבט אחד לא מספיק. רושמים מתי ראינו.',
      rememberKey: 'light',
      discovery: { id: 'light', icon: 'sun', text: 'אותו רכיב נראה אחרת בכל שעה.' },
      demo: [{ c: 'predict', v: 'like' }, { k: 'p2' }, { c: 't', v: 2 }, { toast: /הפתעה/, what: 'all three shine in the evening' }, { shot: '02a-evening' }, { k: 'p2' }, { toast: /אי אפשר לדעת/, what: 'a careful conclusion' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'pole-sides',
      title: 'מאיפה מצלמים?',
      goal: 'כל נקודה מראה אותו דבר?',
      scene: sidesScene, update: sidesUpdate,
      init: { spot: 0, shots: [], flash: false },
      controls: [
        { c: 'spot', type: 'seg', label: 'נקודה על המדרכה', icon: 'person', options: [{ v: 0, label: '1' }, { v: 1, label: '2' }, { v: 2, label: '3' }] },
        { c: 'snap', label: 'מצלמים', icon: 'search', primary: true }
      ],
      readout: s => ({ icon: 'search', label: 'תמונות', value: `${s.shots.length} מתוך 3` }),
      prompt: 'אסור להתקרב. צלמו מכל נקודה.',
      say: S2,
      act(s, a, t) {
        if (a.c === 'spot') { s.spot = a.v; return {}; }
        if (a.c === 'snap') {
          if (s.shots.includes(s.spot)) return { toast: ['info', t.miss.same] };
          s.shots.push(s.spot);
          const done = s.shots.length === 3;
          s.flash = !done;
          return { toast: done ? ['hint', t.surprise, 4200] : ['info', t.snap[s.spot], 2600], prompt: done ? null : t.move, after: done ? null : [300, { c: '_flash' }], done };
        }
        if (a.c === '_flash') { s.flash = false; return { silent: true }; }
      },
      hints: { snap: 'לחצו ״מצלמים״.', move: 'בחרו נקודה שעוד לא צילמתם ממנה.' },
      hint(s) { return s.shots.includes(s.spot) ? [this.hints.move, 'c:spot', 'מכאן כבר צילמתם. מאיפה עוד אפשר להסתכל?'] : [this.hints.snap, 'c:snap', 'מה תראה המצלמה מהנקודה הזו?']; },
      conclusion: 'מכל נקודה רואים משהו אחר.',
      rememberKey: 'sides',
      discovery: { id: 'sides', icon: 'search', text: 'צריך לדעת מאיפה ומתי צולמה תמונה.' },
      demo: [{ c: 'snap' }, { c: 'spot', v: 1 }, { c: 'snap' }, { shot: '03a-two' }, { c: 'spot', v: 2 }, { c: 'snap' }, { toast: /שלוש תמונות/, what: 'three different views' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה מספרים למוקד?',
      goal: 'מה יעזור לאנשי המקצוע?',
      scene: callScene, update: callUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      think: 'מה המוקדן יכול לעשות עם כל דיווח?',
      options: [
        { id: 'vague', label: '״משהו מוזר למעלה״', result: 'מהיר. אבל המוקד לא יודע איזה עמוד ואיזה צד.', effect: 'vague', icon: 'question' },
        { id: 'full', label: 'לספר איפה, מתי ומאיזה צד', result: 'ברור יותר. אבל עדיין לא יודעים אם הרכיב השתנה.', effect: 'full', icon: 'clock' }
      ],
      need: {
        q: 'מה המוקד באמת צריך?',
        think: 'מי יבדוק את העמוד בסוף? ומה הוא צריך לדעת?',
        options: [
          { label: 'לצלם מקרוב', why: 'אסור להתקרב לעמוד חשמל. זה מסוכן.' },
          { label: 'לחכות שיהיה ברור', why: 'תקלה אמיתית יכולה להחמיר.' },
          { label: 'איפה, מתי ומאיזה צד', ok: true, why: 'כך איש המקצוע יודע מה לבדוק, בלי סכנה.' }
        ]
      },
      conclusion: 'איפה, מתי ומאיזה צד. בלי להתקרב.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'דיווח טוב: מקום, שעה וצד, ממרחק בטוח.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם מהחלל, האור משנה.',
      scene: uid => craftScene(uid, 'shared/satellite', { label: 'לוויין צילום במסלול מעל כדור הארץ', w: 300, x: 430, y: 130, q: [[-60, 40], [70, 40]] }),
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
        prompt: 'הזיזו את הלוויין וצלמו.',
        say: S3,
        act(s, a, t) {
          if (a.c === 'pos') { s.pos = a.v; return {}; }
          if (a.c === 'snap') {
            if (s.seen.includes(s.pos)) return { toast: ['info', t.miss.same] };
            s.seen.push(s.pos);
            if (s.pos === 2) return s.seen.length > 1 ? { toast: ['hint', t.bright, 3800], done: true, play: 'find' } : { toast: ['info', t.bright] };
            return { toast: ['info', t.dark] };
          }
        },
        hints: { snap: 'צלמו, הזיזו את הלוויין וצלמו שוב.', right: 'בחרו ״ימין״ וצלמו.' },
        hint(s) { return s.seen.length ? [this.hints.right, 'c:pos', 'קרן השמש פוגעת באגם וממשיכה, כמו במראה. לאן היא ממשיכה?'] : [this.hints.snap, 'c:snap', 'איך נראה האגם מכאן? ואיך ייראה ממקום אחר?']; },
        demo: [{ c: 'snap' }, { c: 'pos', v: 2 }, { c: 'snap' }, { toast: /בוהק/, what: 'the same lake shines from another angle' }] },
      where: 'אותו אגם: כהה או בוהק, לפי הזווית.',
      trueTag: 'זה קורה באמת',
      trueStory: 'בתמונות לוויין, מים נראים כהים או בוהקים, לפי הזווית בין השמש, המים והמצלמה. לכן מדענים בודקים מאיפה צולמה כל תמונה.',
      source: 'מקור: NASA, ברק השמש',
      promptBridge: 'מה ברחוב דומה ללוויין? חברו זוגות.',
      bridgeQ: 'העמוד והחלל: אותה חידה',
      earthHead: 'ברחוב', earthHeadIcon: 'search',
      spaceHead: 'בלוויין',
      pairs: [
        { id: 'shine', earth: 'הרכיב שהבריק בערב', earthIcon: 'sun', space: 'האגם שבהק בזווית אחרת', spaceIcon: 'satellite', why: 'האור והזווית משנים את המראה.' },
        { id: 'note', earth: 'מאיפה ומתי צילמנו', earthIcon: 'clock', space: 'זווית הצילום של הלוויין', spaceIcon: 'search', why: 'בלי לדעת איך צולם, קשה להשוות.' }
      ],
      decoys: [{ space: 'מצלמה חדה יותר בלוויין', spaceIcon: 'search', why: 'גם מצלמה חדה תראה אחרת מכל זווית.' }],
      sparkTitle: 'ומה עם מאיה?',
      spark: 'בחלל רושמים את הזווית. מה תרצו לדעת לפני שמדווחים?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם מהחלל, הזווית משנה את המראה.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'אנשי המקצוע צריכים מידע ברור על רכיב גבוה ורחוק, בלי להתקרב לעמוד.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'למאיה, לאבא שלה ולמוקד.' },
        { icon: 'search', label: 'מה מקשה?', text: 'גובה, אור משתנה, ענפים וזווית.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'לדעת איפה, מתי ומאיזה צד.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'מה עוד הייתם רוצים לדעת על הרכיב?',
      ask: ['הרכיב השתנה, או רק האור?', 'מתי רואים הכי טוב את ראש העמוד?', 'מה המוקדן צריך לשמוע?'],
      hint: 'הסבירו לחבר: למה לא מספיק להסתכל על הרכיב פעם אחת?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

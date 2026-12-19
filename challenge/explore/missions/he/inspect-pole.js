// מרחב חקר: בדיקת עמוד חשמל. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/inspect-pole.html (״בדיקת עמוד חשמל״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · אותו רכיב בשעות אחרות (אור) · שלוש נקודות על המדרכה (צד וענפים) · מה חשוב? · שדר מהחלל (ברק השמש על המים) · האתגר נחשף.
import { initTheme, streetScene, streetUpdate, PARTS, sidesScene, sidesUpdate, SIDES, callScene, callUpdate, glintScene, glintUpdate } from '../../art/inspect-pole.js';
import { craftScene } from '../../space/art.js';

initTheme();

const S1 = {
  dark: 'בבוקר הימני כהה מהשכנים.',
  same: 'נראה כמו השכן שלו.',
  shine: 'גם הוא מבריק.',
  later: 'בחרו שעה חסרה ביומן.',
  noon: 'בצהריים: כמו השכנים.',
  bright: 'הפתעה! בערב כולם מבריקים.',
  ask: 'געו שוב ברכיב הימני.',
  eve: 'בערב: מבריק כמו השכנים.',
  judge: 'בחרו מסקנה לפי היומן.',
  end: 'נכון. מכאן אי אפשר לדעת. רושמים ומדווחים.',
  wrong: { broken: 'בצהריים הוא נראה כמו השכנים. אולי זה האור.', fine: 'בבוקר הוא היה שונה מהשכנים, באותו אור.' },
  word: { dark: 'כהה מהשכנים', same: 'כמו השכנים', bright: 'מבריק!' }
};
const S2 = {
  snap: SIDES,
  ask: 'באיזו תמונה רואים בבירור את פרטי הרכיב הימני?',
  move: 'עברו לנקודה אחרת.',
  right: 'כל נקודה מסתירה משהו אחר. צללית מסתירה פרטים.',
  miss: { same: 'כבר צילמתם מכאן.', pick: ['בתמונה 1 ענף מסתיר אותו.', 'בתמונה 2 הוא מסתתר מאחורי השכן.', 'בתמונה 3 רואים רק צללית.'] }
};
const S3 = {
  dark: 'מכאן האגם נראה כהה.',
  bright: 'הפתעה! עכשיו האגם בוהק כמו מראה!',
  why: 'למה האגם בהק דווקא מכאן?',
  right: 'נכון. האור חזר מהמים אל הלוויין.',
  miss: { same: 'צלמו מזווית אחרת.', first: 'צלמו קודם מזווית אחרת, כדי שיהיה למה להשוות.', water: 'זה אותו אגם, באותו רגע.', near: 'הלוויין לא התקרב. רק הזווית השתנתה.' }
};

export default {
  id: 'inspect-pole',
  layout: 'ref',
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
      init: { t: 0, log: ['', '', ''], said: '', judged: false },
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
      controls: [
        { c: 't', type: 'seg', label: 'שעה', icon: 'clock', options: [{ v: 0, label: 'בוקר' }, { v: 1, label: 'צהריים' }, { v: 2, label: 'ערב' }], off: s => !s.log[0] },
        { c: 'judge', type: 'seg', label: 'מסקנה', icon: 'scale', options: [{ v: 'broken', label: 'הרכיב התקלקל' }, { v: 'fine', label: 'זה רק האור' }, { v: 'unknown', label: 'עוד לא יודעים' }], show: s => s.log.every(Boolean) }
      ],
      readout: s => ({ icon: 'clock', label: 'ביומן', value: `${s.log.filter(Boolean).length} מתוך 3 שעות`, tone: s.log.every(Boolean) ? 'good' : 'cool' }),
      prompt: 'השוו את הרכיבים. געו בהם.',
      say: S1,
      act(s, a, t) {
        const full = () => ({ prompt: s.log.every(Boolean) ? t.judge : t.later });
        if (a.k === 'p0' || a.k === 'p1') { s.said = s.t === 2 ? t.word.bright : t.word.same; return { toast: ['info', s.t === 2 ? t.shine : t.same] }; }
        if (a.k === 'p2') {
          const w = [t.word.dark, t.word.same, t.word.bright][s.t];
          s.said = w; s.log[s.t] = w;
          if (s.t === 0) return { toast: ['info', t.dark], prompt: t.later, ...full() };
          if (s.t === 1) return { toast: ['info', t.noon], ...full() };
          return { toast: ['info', t.eve], ...full() };
        }
        if (a.c === 't') {
          s.t = a.v; s.said = '';
          return a.v === 2 ? { toast: ['hint', t.bright, 4000], prompt: t.ask, play: 'find' } : { toast: ['info', 'השעה השתנתה.'], prompt: t.ask };
        }
        if (a.c === 'judge') {
          if (a.v !== 'unknown') return { toast: ['info', t.wrong[a.v], 3600] };
          s.judged = true; return { toast: ['hint', t.end, 5000], done: true, play: 'find' };
        }
      },
      hints: { look: 'געו ברכיב הימני בראש העמוד.', time: 'בחרו שעה אחרת, וגעו שוב ברכיב הימני.', judge: 'בחרו ״עוד לא יודעים״.',
        think: { look: 'השוו את שלושת הרכיבים. אחד מהם נראה אחרת?', time: 'ביומן חסרות שעות. איך ייראה הרכיב הימני אז?', judge: 'בבוקר הוא היה שונה, ובצהריים לא. זה מספיק כדי להחליט?' } },
      hint(s) {
        const k = !s.log[0] ? 'look' : !s.log.every(Boolean) ? 'time' : 'judge';
        const to = { look: 'k:p2', time: s.log[s.t] ? 'c:t' : 'k:p2', judge: 'c:judge' }[k];
        return [this.hints[k], to, this.hints.think[k]];
      },
      conclusion: 'האור משנה את המראה, אז מבט אחד לא מספיק. רושמים מתי ראינו.',
      rememberKey: 'light',
      discovery: { id: 'light', icon: 'sun', text: 'אותו רכיב נראה אחרת בכל שעה.' },
      demo: [{ c: 'predict', v: 'like' }, { k: 'p2' }, { c: 't', v: 1 }, { k: 'p2' }, { c: 't', v: 2 }, { toast: /הפתעה/, what: 'all three shine in the evening' }, { shot: '02a-evening' }, { k: 'p2' }, { c: 'judge', v: 'unknown' }, { toast: /אי אפשר לדעת/, what: 'a careful conclusion' }],
      paths: [
        { name: 'a neighbour looks alike', demo: [{ k: 'p0' }, { toast: /כמו השכן/ }] },
        { name: 'hasty conclusions', demo: [{ k: 'p2' }, { c: 't', v: 1 }, { k: 'p2' }, { c: 't', v: 2 }, { k: 'p2' }, { c: 'judge', v: 'broken' }, { toast: /אולי זה האור/ }, { c: 'judge', v: 'fine' }, { toast: /באותו אור/ }] }
      ]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'pole-sides',
      title: 'מאיפה מצלמים?',
      goal: 'כל נקודה מראה אותו דבר?',
      scene: sidesScene, update: sidesUpdate,
      init: { spot: 0, shots: [], flash: false },
      controls: [
        { c: 'spot', type: 'seg', label: 'נקודה', icon: 'person', options: [{ v: 0, label: '1' }, { v: 1, label: '2' }, { v: 2, label: '3' }], show: s => s.shots.length < 3 },
        { c: 'snap', label: 'מצלמים', icon: 'search', primary: true, show: s => s.shots.length < 3 },
        { c: 'pick', type: 'seg', label: 'תמונה', icon: 'search', options: [{ v: 0, label: '1' }, { v: 1, label: '2' }, { v: 2, label: '3' }, { v: 'none', label: 'באף אחת' }], show: s => s.shots.length === 3 }
      ],
      readout: s => ({ icon: 'search', label: 'תמונות', value: `${s.shots.length} מתוך 3`, tone: s.shots.length === 3 ? 'good' : 'cool' }),
      prompt: 'אסור להתקרב. צלמו מכל נקודה.',
      say: S2,
      act(s, a, t) {
        if (a.c === 'spot') { s.spot = a.v; return {}; }
        if (a.c === 'snap') {
          if (s.shots.includes(s.spot)) return { toast: ['info', t.miss.same] };
          s.shots.push(s.spot);
          const all = s.shots.length === 3;
          s.flash = true;
          return { toast: ['info', t.snap[s.spot], 3000], prompt: all ? t.ask : t.move, after: [300, { c: '_flash' }] };
        }
        if (a.c === '_flash') { s.flash = false; return { silent: true }; }
        if (a.c === 'pick') {
          if (a.v !== 'none') { s.spot = a.v; return { toast: ['info', t.miss.pick[a.v], 3400] }; }
          return { toast: ['hint', t.right, 4500], done: true, play: 'find' };
        }
      },
      hints: { snap: 'לחצו ״מצלמים״.', move: 'בחרו נקודה שעוד לא צילמתם ממנה.', pick: 'בחרו ״באף אחת״.' },
      hint(s) {
        if (s.shots.length === 3) return [this.hints.pick, 'c:pick', 'הסתכלו בכל תמונה: מה מסתיר את הרכיב הימני?'];
        return s.shots.includes(s.spot) ? [this.hints.move, 'c:spot', 'מכאן כבר צילמתם. מאיפה עוד אפשר להסתכל?'] : [this.hints.snap, 'c:snap', 'מה תראה המצלמה מהנקודה הזו?'];
      },
      conclusion: 'מכל נקודה רואים משהו אחר.',
      rememberKey: 'sides',
      discovery: { id: 'sides', icon: 'search', text: 'צריך לדעת מאיפה ומתי צולמה תמונה.' },
      demo: [{ c: 'snap' }, { c: 'spot', v: 1 }, { c: 'snap' }, { shot: '03a-two' }, { c: 'spot', v: 2 }, { c: 'snap' }, { toast: /צללית/ }, { c: 'pick', v: 'none' }, { toast: /כל נקודה מסתירה/, what: 'no single spot shows the part' }],
      paths: [
        { name: 'same spot twice', demo: [{ c: 'snap' }, { wait: 400 }, { c: 'snap' }, { toast: /כבר צילמתם/ }] },
        { name: 'a photo that hides it', demo: [{ c: 'snap' }, { c: 'spot', v: 1 }, { c: 'snap' }, { c: 'spot', v: 2 }, { c: 'snap' }, { c: 'pick', v: 0 }, { toast: /ענף/ }, { c: 'pick', v: 1 }, { toast: /מאחורי השכן/ }, { c: 'pick', v: 2 }, { toast: /רק צללית/ }] }
      ]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה מספרים למוקד?',
      goal: 'מה יעזור לאנשי המקצוע?',
      scene: callScene, update: callUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      think: 'מה המוקדן יכול לעשות עם כל דיווח?',
      options: [
        { id: 'vague', label: '״משהו מוזר למעלה״', result: 'מהיר. אבל המוקד לא יודע איזה עמוד ואיזה צד.', effect: 'vague', icon: 'question' },
        { id: 'full', label: 'לספר איפה, מתי ומאיזה צד', result: 'ברור יותר. אבל עדיין לא יודעים אם יש תקלה.', effect: 'full', icon: 'clock' }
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
      story: 'לוויינים מצלמים את כדור הארץ.',
      console: { kind: 'sim', play: 'pole-glint', title: 'מצלמת הלוויין',
        scene: glintScene, update: glintUpdate,
        init: { pos: 0, seen: [] },
        controls: [
          { c: 'pos', type: 'seg', label: 'הלוויין', icon: 'satellite', options: [{ v: 0, label: 'שמאל' }, { v: 1, label: 'מעל' }, { v: 2, label: 'ימין' }], show: s => !s.seen.includes(2) },
          { c: 'snap', label: 'מצלמים', icon: 'search', primary: true, show: s => !s.seen.includes(2) },
          { c: 'why', type: 'seg', label: 'למה?', icon: 'sun', options: [{ v: 'water', label: 'המים השתנו' }, { v: 'mirror', label: 'האור חזר אליו' }, { v: 'near', label: 'הלוויין התקרב' }], show: s => s.seen.includes(2) }
        ],
        prompt: 'הזיזו את הלוויין וצלמו.',
        say: S3,
        act(s, a, t) {
          if (a.c === 'pos') { s.pos = a.v; return {}; }
          if (a.c === 'snap') {
            if (s.seen.includes(s.pos)) return { toast: ['info', t.miss.same] };
            if (s.pos === 2 && !s.seen.length) return { toast: ['info', t.miss.first, 3400], prompt: 'צלמו קודם מהצד או מלמעלה.' };
            s.seen.push(s.pos);
            if (s.pos === 2) return { toast: ['hint', t.bright, 3800], prompt: t.why, play: 'find' };
            return { toast: ['info', t.dark] };
          }
          if (a.c === 'why') {
            if (a.v !== 'mirror') return { toast: ['info', t.miss[a.v], 3400] };
            return { toast: ['good', t.right, 4000], done: true, play: 'find' };
          }
        },
        hints: { snap: 'צלמו, הזיזו את הלוויין וצלמו שוב.', right: 'בחרו ״ימין״ וצלמו.', why: 'בחרו ״האור חזר אליו״.' },
        hint(s) {
          if (s.seen.includes(2)) return [this.hints.why, 'c:why', 'עקבו אחרי הקו הצהוב מהשמש. לאן הוא ממשיך אחרי המים?'];
          if (!s.seen.length && s.pos === 2) return ['בחרו קודם זווית אחרת כדי להשוות.', 'c:pos', 'איך נראה האגם מצד שמאל או מלמעלה?'];
          return s.seen.length ? [this.hints.right, 'c:pos', 'קרן השמש פוגעת באגם וממשיכה, כמו במראה. לאן היא ממשיכה?'] : [this.hints.snap, 'c:snap', 'איך נראה האגם מכאן? ואיך ייראה ממקום אחר?'];
        },
        demo: [{ c: 'snap' }, { c: 'pos', v: 2 }, { c: 'snap' }, { toast: /בוהק/, what: 'the same lake shines from another angle' }, { c: 'why', v: 'mirror' }, { toast: /חזר מהמים/, what: 'the child explains the glint' }],
        paths: [
          { name: 'same angle twice', demo: [{ c: 'snap' }, { c: 'snap' }, { toast: /מזווית אחרת/ }] },
          { name: 'bright image needs a comparison', demo: [{ c: 'pos', v: 2 }, { c: 'snap' }, { toast: /קודם מזווית אחרת/ }] },
          { name: 'wrong reasons', demo: [{ c: 'snap' }, { c: 'pos', v: 2 }, { c: 'snap' }, { c: 'why', v: 'water' }, { toast: /אותו אגם/ }, { c: 'why', v: 'near' }, { toast: /הזווית השתנתה/ }] }
        ] },
      where: 'אותו אגם: כהה או בוהק, לפי הזווית.',
      trueTag: 'זה קורה באמת',
      trueStory: 'בתמונות לוויין, מים נראים כהים או בוהקים לפי הזווית בין השמש, המים והמצלמה. לכן רושמים איך צולמה כל תמונה.',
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
      spark: 'מה עוד תרצו לבדוק לפני שמדווחים?',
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

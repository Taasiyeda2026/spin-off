// מרחב חקר: הדלת שלא נסגרת. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/leak-door.html (״הדלת שלא נסגרת״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · צופים במבקרים (זמן פתיחה ארוך אינו תמיד תקלה) · יומן הספרנית (תנאים שמופיעים יחד) · מה חשוב? · שדר מהחלל (וויאג׳ר 1) · האתגר נחשף.
import { doorScene, doorUpdate, logScene, logUpdate, entryScene, entryUpdate, voyagerScene, voyagerUpdate } from '../../art/leak-door.js';
import { craftScene } from '../../space/art.js';

const SECS = { fast: 5, slow: 14, group: 26 };
const S1 = {
  fast: 'הדלת נפתחה ונסגרה תוך 5 שניות.',
  slow: 'הדלת חיכתה 14 שניות, עד שהמבקרת עברה בבטחה.',
  group: 'הילדים נשארו באזור המקווקו, והדלת חיכתה 26 שניות.',
  next: 'בחרו מבקר אחר.',
  miss: { same: 'כבר צפיתם במבקר הזה. בחרו מישהו אחר.' }
};
const S2 = {
  people: 'בפתיחות של יותר מ־30 שניות לא עבר איש.',
  wind: 'בכל פתיחה של יותר מ־30 שניות נשבה רוח.',
  stand: 'בכל פתיחה של יותר מ־30 שניות התצוגה עמדה ליד הדלת.',
  more: 'רשמו עוד פרט.',
  miss: { faces: 'לא צריך. לא שומרים פרטים מזהים.' }
};
const S3 = {
  att: 'דיווח הכיוון נראה משובש לגמרי.',
  sig: 'האות חזק ויציב, כמו תמיד.',
  ant: 'נכון! האות חזק, אז האנטנה מכוונת. רק הדיווח השתבש.',
  miss: {
    no: 'אם האנטנה הייתה פונה הצידה, האות היה נחלש. מה מראה מסך האות?',
    early: 'אולי. איך אפשר לבדוק את זה? הסתכלו במסכים.'
  }
};

export default {
  id: 'leak-door',
  layout: 'ref',
  domain: 'leak',
  domainName: 'זיהוי תקלות',
  title: 'הדלת שלא נסגרת',
  article: 'leak-door.html',
  domainHub: 'challenge-leak.html',
  sourceUrl: 'https://www.jpl.nasa.gov/news/engineers-solve-data-glitch-on-nasas-voyager-1',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/leak-door/scene.webp', imageSmall: 'assets/leak-door/scene-640.webp',
      from: 'שדר מהספרייה',
      quote: '״הדלת שכחה להיסגר!״',
      lines: ['יובל קורא ליד הדלפק, והדלת שוב פתוחה.', 'הספרנית בטוחה: ״החיישן מקולקל!״'],
      mission: 'המשימה שלכם: לגלות מתי זו באמת תקלה.',
      cta: 'עומדים ליד הדלפק'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'door-visitors',
      title: 'צופים בדלת',
      goal: 'דלת פתוחה הרבה זמן: היא מקולקלת?',
      scene: doorScene, update: doorUpdate,
      init: { pick: 'fast', who: '', walk: 0, open: false, secs: 0, last: 0, seen: [] },
      controls: [
        { c: 'pick', type: 'seg', label: 'מי נכנס?', icon: 'person', options: [{ v: 'fast', label: 'ילד ממהר' }, { v: 'slow', label: 'מבקרת בכיסא גלגלים' }, { v: 'group', label: 'קבוצת ילדים' }] },
        { c: 'watch', label: 'צופים', icon: 'search', primary: true }
      ],
      readout: s => ({ icon: 'clock', label: 'פתיחות שנמדדו', value: `${s.seen.length} מתוך 3` }),
      predict: { q: 'ילד ממהר: 5 שניות. ומבקרת בכיסא גלגלים?', options: [
        { v: 'same', label: 'גם 5 שניות' },
        { v: 'more', label: 'יותר זמן', ok: true }
      ] },
      prompt: 'צופים במי שנכנס.',
      coach: 'c:watch',
      say: S1,
      act(s, a, t) {
        if (a.c === 'pick') { s.pick = a.v; return {}; }
        if (a.c === 'watch') {
          if (s.seen.includes(s.pick)) return { toast: ['info', t.miss.same] };
          Object.assign(s, { who: s.pick, walk: 0, open: false, secs: 0, last: 0 });
          return { silent: true, lock: true, after: [150, { c: '_in' }] };
        }
        if (a.c === '_in') { s.walk = 1; s.open = true; return { silent: true, lock: true, after: [s.who === 'slow' ? 3000 : 1700, { c: '_out' }] }; }
        if (a.c === '_out') { s.walk = 2; s.secs = SECS[s.who]; return { silent: true, lock: true, after: [s.who === 'group' ? 2200 : 900, { c: '_close' }] }; }
        if (a.c === '_close') {
          s.open = false; s.last = s.secs; s.secs = 0; s.seen.push(s.who);
          const done = s.seen.length === 3, wow = s.who !== 'fast';
          return { toast: [wow ? 'hint' : 'info', t[s.who], wow ? 4200 : 2600], prompt: done ? null : t.next, play: wow ? 'find' : null, done };
        }
      },
      hints: { watch: 'לחצו ״צופים״.', pick: 'בחרו מבקר שעוד לא צפיתם בו.', thinkWatch: 'מה תעשה הדלת כשמישהו עובר בה? בואו נראה.', thinkPick: 'מי עוד נכנס לספרייה? האם כולם עוברים באותה מהירות?' },
      hint(s) { return s.seen.includes(s.pick) ? [this.hints.pick, 'c:pick', this.hints.thinkPick] : [this.hints.watch, 'c:watch', this.hints.thinkWatch]; },
      conclusion: 'פתיחה ארוכה היא לא תמיד תקלה. לפעמים הדלת שומרת על מי שעובר.',
      rememberKey: 'normal',
      discovery: { id: 'normal', icon: 'person', text: 'דלת שמחכה למבקרת איטית עושה את עבודתה.' },
      paths: [{ name: 'same visitor twice', demo: [{ c: 'watch' }, { wait: 300 }, { c: 'watch' }, { toast: /כבר צפיתם/ }] }],
      demo: [{ c: 'predict', v: 'same' }, { c: 'watch' }, { wait: 300 }, { c: 'pick', v: 'slow' }, { c: 'watch' }, { wait: 300 }, { toast: /חיכתה/, what: 'the long opening was for safety' }, { shot: '02a-slow' }, { c: 'pick', v: 'group' }, { c: 'watch' }, { wait: 300 }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'door-log',
      title: 'היומן של הספרנית',
      goal: 'מה קרה בפעמים הארוכות?',
      scene: logScene, update: logUpdate,
      init: { cols: [], faces: false },
      controls: [
        { c: 'people', label: 'מי היה שם', icon: 'person', off: s => s.cols.includes('people') },
        { c: 'wind', label: 'רוח', icon: 'cloud', off: s => s.cols.includes('wind') },
        { c: 'stand', label: 'תצוגת ספרים', icon: 'grid', off: s => s.cols.includes('stand') },
        { c: 'faces', label: 'צילום פנים', icon: 'x', off: s => s.faces }
      ],
      readout: s => ({ icon: 'search', label: 'פרטים ביומן', value: `${s.cols.length} מתוך 3` }),
      prompt: 'הדלת נשארה פתוחה הרבה פעמים. מה עוד כדאי לרשום ביומן?',
      say: S2,
      act(s, a, t) {
        if (a.c === 'faces') { s.faces = true; return { toast: ['info', t.miss.faces, 3200] }; }
        if (!['people', 'wind', 'stand'].includes(a.c) || s.cols.includes(a.c)) return {};
        s.cols.push(a.c);
        const done = s.cols.length === 3;
        return { toast: done ? ['hint', t.stand, 5200] : ['info', t[a.c], 3000], prompt: done ? null : t.more, play: done ? 'find' : null, done };
      },
      hints: { add: 'בחרו פרט נוסף לרשום ביומן.', think: 'מה עוד היה יכול להיות שונה בפעמים הארוכות, ליד הדלת?' },
      hint(s) { return [this.hints.add, s.cols.includes('people') ? (s.cols.includes('wind') ? 'c:stand' : 'c:wind') : 'c:people', this.hints.think]; },
      conclusion: 'רוח ותצוגה הופיעו תמיד יחד. אז מי מהן מפעילה את החיישן? עוד אי אפשר לדעת.',
      rememberKey: 'pattern',
      discovery: { id: 'pattern', icon: 'search', text: 'שני תנאים שמופיעים יחד מראים דפוס, לא סיבה.' },
      paths: [{ name: 'privacy and exact long-opening pattern', demo: [{ c: 'faces' }, { toast: /לא שומרים/ }, { c: 'people' }, { toast: /יותר מ־30 שניות/ }, { c: 'wind' }, { toast: /יותר מ־30 שניות/ }, { c: 'stand' }, { toast: /יותר מ־30 שניות/ }] }],
      demo: [{ c: 'faces' }, { toast: /לא שומרים/, what: 'faces are not needed' }, { c: 'people' }, { c: 'wind' }, { shot: '03a-wind' }, { c: 'stand' }, { toast: /יותר מ־30 שניות/, what: 'same pattern in openings longer than 30 seconds' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה חשוב בדלת?',
      goal: 'ואם נשנה את זמן הפתיחה?',
      scene: entryScene, update: entryUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      think: 'מה יקרה למבקרת בכיסא הגלגלים, ומה יקרה לאוויר בספרייה, בכל אפשרות?',
      options: [
        { id: 'short', label: 'דלת שנסגרת מהר', result: 'פחות חום נכנס, אבל מי שאיטי לא מספיק לעבור.', effect: 'short', icon: 'clock' },
        { id: 'keep', label: 'דלת שמחכה תמיד', result: 'כולם עוברים, אבל חום נכנס כל הזמן.', effect: 'keep', icon: 'person' }
      ],
      need: { q: 'איזו דלת מתאימה לכולם?', think: 'בכל אפשרות משהו נפגע. מה ישמור גם על המבקרים וגם על האוויר?', hint: 'בחרו את מה שעוזר בשני המקרים.', options: [
        { label: 'דלת שתמיד נסגרת מהר', why: 'מי שאיטי עלול להיתקע.' },
        { label: 'דלת שמחכה רק כשמישהו עובר', ok: true, why: 'כך כולם עוברים בבטחה, וחום לא בורח.' },
        { label: 'דלת שתמיד פתוחה', why: 'חום נכנס כל היום, גם בלי מבקרים.' }
      ] },
      conclusion: 'צריך כניסה בטוחה לכולם, וגם דלת שלא פתוחה בלי צורך.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'דלת טובה שומרת על המבקרים, ולא מבזבזת חום.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, נתון מוזר לא אומר שהכול מקולקל.',
      scene: uid => craftScene(uid, 'leak-door/voyager-1', { label: 'החללית וויאג׳ר 1, רחוק מאוד מכדור הארץ', w: 250, y: 170, horizon: false }),
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לחללית רחוקה…',
      story: 'וויאג׳ר 1 רחוקה מאוד, ואין בה אנשים. אות ממנה מגיע אלינו אחרי כמעט יום.',
      console: { kind: 'sim', play: 'door-voyager', title: 'מסכי וויאג׳ר 1', liveTag: 'הגיע אחרי כמעט יום',
        scene: voyagerScene, update: voyagerUpdate,
        init: { seen: [], ant: false, aim: '', noise: '7F 00 ## 3A ??' },
        hits: [
          { k: 'att', area: [580, 166, 380, 90], label: 'מסך דיווח הכיוון' },
          { k: 'sig', area: [580, 60, 380, 90], label: 'מסך עוצמת האות' }
        ],
        controls: [{ c: 'aim', type: 'seg', label: 'האנטנה מכוונת לכדור הארץ?', icon: 'satellite', options: [{ v: 'yes', label: 'כן' }, { v: 'no', label: 'לא' }] }],
        prompt: 'נתוני הכיוון מוזרים. האם האנטנה עדיין מכוונת אלינו?',
        say: S3,
        act(s, a, t) {
          if (a.c === 'aim') {
            s.aim = a.v;
            if (a.v === 'no') return { toast: ['info', t.miss.no, 4200] };
            if (!s.seen.includes('sig')) return { toast: ['info', t.miss.early, 3200] };
            s.ant = true; return { toast: ['hint', t.ant, 5200], done: true, play: 'find' };
          }
          if (!a.k || s.seen.includes(a.k)) return {};
          s.seen.push(a.k);
          if (a.k === 'att') s.noise = 'Z9 ## 00 ?? 7F';
          return { toast: ['info', t[a.k]] };
        },
        hints: { look: 'געו במסך עוצמת האות.', aim: 'עכשיו ענו: האנטנה מכוונת?', thinkLook: 'אם האנטנה הייתה פונה הצידה, מה היה קורה לאות שמגיע אלינו?', thinkAim: 'האות חזק ויציב. מה זה אומר על הכיוון של האנטנה?' },
        hint(s) { return s.seen.includes('sig') ? [this.hints.aim, 'c:aim', this.hints.thinkAim] : [this.hints.look, 'k:sig', this.hints.thinkLook]; },
        demo: [{ c: 'aim', v: 'no' }, { toast: /נחלש/, what: 'a turned antenna would weaken the signal' }, { k: 'att' }, { k: 'sig' }, { c: 'aim', v: 'yes' }, { toast: /מכוונת/, what: 'strong signal: the antenna still points at the Earth' }] },
      where: 'הנתון משובש, אבל החללית המשיכה לעבוד.',
      trueTag: 'זה קרה באמת',
      trueStory: 'ב־2022 וויאג׳ר 1 שלחה נתוני כיוון משובשים, אבל האות נשאר חזק. המהנדסים מצאו שהנתונים עברו דרך מחשב ישן שכבר לא עבד, ותיקנו בהודעה מכדור הארץ.',
      source: 'מקור: NASA JPL, תקלת נתונים בוויאג׳ר 1',
      promptBridge: 'איזה דבר בוויאג׳ר מזכיר כל דבר מהספרייה?',
      bridgeQ: 'הדלת והחללית: אותה חידה',
      earthHead: 'בספרייה', earthHeadIcon: 'search',
      spaceHead: 'בוויאג׳ר',
      pairs: [
        { id: 'odd', earth: 'דלת שנשארה פתוחה הרבה זמן', earthIcon: 'clock', space: 'נתוני כיוון משובשים', spaceIcon: 'satellite', why: 'נראה מוזר, אבל לא ברור מה השתבש.' },
        { id: 'check', earth: 'בודקים מי עבר בדלת', earthIcon: 'person', space: 'בודקים את עוצמת האות', spaceIcon: 'gauge', why: 'סימן נוסף עוזר לבדוק.' }
      ],
      decoys: [{ space: 'אסטרונאוט שמתקן את האנטנה', spaceIcon: 'person', why: 'בוויאג׳ר אין אנשים. מתקנים בהודעות מכדור הארץ.' }],
      sparkTitle: 'ומה עם יובל?',
      spark: 'מה יעזור ליובל להבדיל בין תקין לחריג?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, משווים כמה סימנים לפני שקובעים.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'קשה לדעת מתי הדלת פתוחה בשביל מבקר, ומתי בלי צורך.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לספרנית ולמבקרים.' },
        { icon: 'search', label: 'מה מקשה?', text: 'זה לא קורה תמיד, ותנאים מופיעים יחד.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'לדעת מתי הפתיחה מיותרת, בלי לפגוע בפרטיות.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'דלת פתוחה: תקלה או עבודה טובה? מה תבדקו קודם?',
      ask: ['האם הדלת נפתחת גם בלי מבקרים?', 'האם זה קורה רק ברוח?', 'ומה אם התצוגה רחוקה?'],
      hint: 'הסבירו לחבר: למה דלת שמחכה זמן רב יכולה להיות דלת טובה?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

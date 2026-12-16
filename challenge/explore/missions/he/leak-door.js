// מרחב חקר: הדלת שלא נסגרת. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/leak-door.html (״הדלת שלא נסגרת״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · צופים במבקרים (זמן פתיחה ארוך אינו תמיד תקלה) · יומן הספרנית (תנאים שמופיעים יחד) · מה חשוב? · שדר מהחלל (וויאג׳ר 1) · האתגר נחשף.
import { doorScene, doorUpdate, logScene, logUpdate, entryScene, entryUpdate, voyagerScene, voyagerUpdate } from '../../art/leak-door.js';
import { stationScene } from '../../space/art.js';

const SECS = { fast: 5, slow: 14, group: 26 };
const S1 = {
  fast: 'ילד עבר מהר. הדלת נפתחה ונסגרה תוך 5 שניות.',
  slow: 'הפתעה! הדלת חיכתה 14 שניות, עד שהמבקרת עברה בבטחה. זה דווקא טוב!',
  group: 'כולם עברו, והדלת עדיין פתוחה. רגיל או חריג? עוד אי אפשר לדעת.',
  next: 'בחרו מבקר אחר וצפו שוב.',
  miss: { same: 'כבר צפיתם במבקר הזה. בחרו מישהו אחר.' }
};
const S2 = {
  prompt: 'הדלת נשארה פתוחה הרבה פעמים. מה עוד כדאי לרשום ביומן?',
  people: 'בפעמים הארוכות לא היה אף אחד ליד הדלת!',
  wind: 'בכל הפעמים הארוכות נשבה רוח חזקה.',
  stand: 'הפתעה! גם התצוגה עמדה ליד הדלת בדיוק באותן פעמים. רוח או תצוגה? אי אפשר לדעת עדיין.',
  more: 'רשמו עוד פרט.',
  miss: { faces: 'את זה לא צריך. לא שומרים פרטים מזהים של מבקרים.' }
};
const S3 = {
  prompt: 'החללית שולחת נתונים מוזרים. בדקו את המסכים.',
  att: 'דיווח הכיוון נראה משובש לגמרי.',
  sig: 'אבל האות חזק ויציב. החללית ממשיכה לעבוד.',
  ant: 'הפתעה! האנטנה עדיין מכוונת בדיוק לכדור הארץ. החללית בסדר. משהו בדיווח השתבש.',
  miss: { first: 'קודם בדקו את שני המסכים העליונים.' }
};

export default {
  id: 'leak-door',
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
      lines: ['דלת הזכוכית נשארת לפעמים פתוחה.', 'כשאיש התחזוקה מגיע, הכול נראה תקין.'],
      mission: 'המשימה שלכם: לגלות מתי זו תקלה, ומתי הדלת עושה בדיוק מה שצריך.',
      cta: 'עומדים ליד הדלפק'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'door-visitors',
      title: 'צופים בדלת',
      goal: 'דלת שנשארת פתוחה זמן רב, היא מקולקלת?',
      scene: doorScene, update: doorUpdate,
      init: { pick: 'fast', who: '', walk: 0, open: false, secs: 0, last: 0, seen: [] },
      controls: [
        { c: 'pick', type: 'seg', label: 'מי נכנס?', icon: 'person', options: [{ v: 'fast', label: 'ילד ממהר' }, { v: 'slow', label: 'מבקרת עם שקית' }, { v: 'group', label: 'קבוצת ילדים' }] },
        { c: 'watch', label: 'צופים', icon: 'search', primary: true }
      ],
      readout: s => ({ icon: 'clock', label: 'פתיחות שנמדדו', value: `${s.seen.length} מתוך 3` }),
      prompt: 'לא עומדים מול הדלת בכוונה. רק צופים במי שנכנס.',
      coach: 'c:watch',
      say: S1,
      act(s, a, t) {
        if (a.c === 'pick') { s.pick = a.v; return { coach: s.seen.includes(a.v) ? null : 'c:watch' }; }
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
          return { toast: [wow ? 'hint' : 'info', t[s.who], wow ? 4200 : 2600], prompt: done ? null : t.next, coach: done ? null : 'c:pick', play: wow ? 'find' : null, done };
        }
      },
      hints: { watch: 'לחצו ״צופים״.', pick: 'בחרו מבקר שעוד לא צפיתם בו.' },
      hint(s) { return s.seen.includes(s.pick) ? [this.hints.pick, 'c:pick'] : [this.hints.watch, 'c:watch']; },
      conclusion: 'זמן פתיחה ארוך אינו תמיד תקלה. לפעמים הדלת שומרת על מי שעובר.',
      rememberKey: 'normal',
      discovery: { id: 'normal', icon: 'person', text: 'דלת שמחכה למבקרת איטית עושה בדיוק מה שצריך.' },
      demo: [{ c: 'watch' }, { wait: 300 }, { c: 'watch' }, { toast: /כבר צפיתם/, what: 'same visitor twice' }, { c: 'pick', v: 'slow' }, { c: 'watch' }, { wait: 300 }, { toast: /חיכתה/, what: 'the long opening was for safety' }, { shot: '02a-slow' }, { c: 'pick', v: 'group' }, { c: 'watch' }, { wait: 300 }]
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
      prompt: S2.prompt,
      coach: 'c:people',
      say: S2,
      act(s, a, t) {
        if (a.c === 'faces') { s.faces = true; return { toast: ['info', t.miss.faces, 3200] }; }
        if (!['people', 'wind', 'stand'].includes(a.c) || s.cols.includes(a.c)) return {};
        s.cols.push(a.c);
        const done = s.cols.length === 3;
        return { toast: done ? ['hint', t.stand, 5200] : ['info', t[a.c], 3000], prompt: done ? null : t.more, play: done ? 'find' : null, done };
      },
      hints: { add: 'בחרו פרט נוסף לרשום ביומן.' },
      hint(s) { return [this.hints.add, s.cols.includes('people') ? (s.cols.includes('wind') ? 'c:stand' : 'c:wind') : 'c:people']; },
      conclusion: 'רואים מתי זה קורה. עוד לא יודעים למה. ״החיישן מקולקל״ זה הסבר שלא הוכח.',
      rememberKey: 'pattern',
      discovery: { id: 'pattern', icon: 'search', text: 'שני תנאים שמופיעים יחד מראים דפוס, לא סיבה.' },
      demo: [{ c: 'faces' }, { toast: /לא שומרים/, what: 'faces are not needed' }, { c: 'people' }, { c: 'wind' }, { shot: '03a-wind' }, { c: 'stand' }, { toast: /רוח או תצוגה/, what: 'two conditions together' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה חשוב בדלת?',
      goal: 'מה יקרה אם נשנה את זמן הפתיחה?',
      scene: entryScene, update: entryUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'short', label: 'דלת שנסגרת מהר', result: 'פחות אוויר חם נכנס. אבל מי שהולך לאט לא מספיק לעבור.', effect: 'short', icon: 'clock' },
        { id: 'keep', label: 'דלת שמחכה תמיד', result: 'כולם עוברים בבטחה. אבל אוויר חם נכנס, והדפים עפים.', effect: 'keep', icon: 'person' }
      ],
      conclusion: 'הספרנית רוצה גם כניסה בטוחה ונגישה, וגם דלת שלא פתוחה בלי צורך.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'צריך לשמור על כל המבקרים, וגם לא לבזבז חום וקור.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, נתון מוזר אינו תמיד תקלה במערכת.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לחללית רחוקה…',
      story: 'וויאג׳ר 1 טסה כבר עשרות שנים, רחוק מאוד מכל כוכבי הלכת.',
      console: { kind: 'sim', play: 'door-voyager', title: 'מסכי וויאג׳ר 1',
        scene: voyagerScene, update: voyagerUpdate,
        init: { seen: [], ant: false, noise: '7F 00 ## 3A ??' },
        hits: [
          { k: 'att', area: [580, 166, 380, 90], label: 'מסך דיווח הכיוון' },
          { k: 'sig', area: [580, 60, 380, 90], label: 'מסך עוצמת האות' },
          { k: 'ant', area: [580, 272, 380, 90], label: 'מסך האנטנה' }
        ],
        prompt: S3.prompt, coach: 'k:att',
        say: S3,
        act(s, a, t) {
          if (a.k === 'ant') {
            if (s.seen.length < 2) return { toast: ['info', t.miss.first] };
            s.ant = true; return { toast: ['hint', t.ant, 4600], done: true, play: 'find' };
          }
          if (s.seen.includes(a.k)) return {};
          s.seen.push(a.k);
          if (a.k === 'att') s.noise = 'Z9 ## 00 ?? 7F';
          return { toast: ['info', t[a.k]], coach: s.seen.length < 2 ? (a.k === 'att' ? 'k:sig' : 'k:att') : 'k:ant' };
        },
        hints: { look: 'געו במסך שעוד לא בדקתם.', ant: 'געו במסך האנטנה.' },
        hint(s) { return s.seen.length < 2 ? [this.hints.look, s.seen.includes('att') ? 'k:sig' : 'k:att'] : [this.hints.ant, 'k:ant']; },
        demo: [{ k: 'ant' }, { toast: /קודם/, what: 'check the other screens first' }, { k: 'att' }, { k: 'sig' }, { k: 'ant' }, { toast: /מכוונת/, what: 'the spacecraft is fine, the report is wrong' }] },
      where: 'הנתון נראה משובש, אבל החללית עצמה עבדה כרגיל.',
      trueTag: 'זה קורה באמת',
      trueStory: 'ב־2022 החללית וויאג׳ר 1 שלחה נתוני כיוון משובשים. אבל האות שלה נשאר חזק, כלומר האנטנה עדיין כוונה לכדור הארץ. המהנדסים בדקו בזהירות ומצאו שרק הדיווח השתבש.',
      source: 'מקור: NASA JPL, תקלת נתונים בוויאג׳ר 1',
      promptBridge: 'מה דומה? געו בכל דבר מהספרייה.',
      bridgeQ: 'הדלת והחללית: אותה חידה',
      earthHead: 'בספרייה', earthHeadIcon: 'search',
      spaceHead: 'בוויאג׳ר',
      pairs: [
        { id: 'odd', earth: 'דלת שנשארה פתוחה', earthIcon: 'clock', space: 'נתוני כיוון משובשים', spaceIcon: 'satellite', why: 'משהו נראה מוזר, אבל לא ברור שזו תקלה.' },
        { id: 'check', earth: 'מבקרת שעברה בבטחה', earthIcon: 'person', space: 'אות חזק ויציב', spaceIcon: 'gauge', why: 'סימן נוסף מראה שהמערכת עושה את עבודתה.' }
      ],
      sparkTitle: 'ומה עם יובל?',
      spark: 'אילו סימנים יעזרו ליובל להבדיל בין תקין לחריג?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, משווים כמה נתונים לפני שקובעים שיש תקלה.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'קשה להבדיל בין דלת שעושה את עבודתה לבין דלת שנשארת פתוחה בלי צורך, בלי לסכן מבקרים.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לספרנית, לאיש התחזוקה ולכל המבקרים.' },
        { icon: 'search', label: 'מה מקשה?', text: 'זה לא קורה בכל פעם, ותנאים מופיעים יחד.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'תיעוד בטוח, בלי פרטים מזהים.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה דלת שמחכה זמן רב יכולה להיות דלת טובה?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

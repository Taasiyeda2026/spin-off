// מרחב חקר: נוחות בימי חום וקור. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/cool-comfort.html (״נוחות בימי חום וקור״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · שלוש תחנות (מרגישים, מודדים, מוצאים את הסיבה) · הצל בורח (מנחשים איפה יהיה) · מה חשוב? · שדר מהחלל (חליפת חלל) · האתגר נחשף.
import { yardScene, yardUpdate, STATIONS, shadowScene, shadowUpdate, BENCHES, shadeAt, groupScene, groupUpdate, suitScene, suitUpdate } from '../../art/cool-comfort.js';
import { stationScene } from '../../space/art.js';

const S1 = {
  feel: { a: '״אצלי לוהט!״', b: '״אצלי נעים.״', c: '״אצלי קר בגלל הרוח!״' },
  words: { a: 'לוהט!', b: 'נעים', c: 'קר!' },
  measured: 'האוויר בצל של כל תחנה: כמעט אותו חום!',
  prompt2: 'אז למה? געו בתחנה, ובחרו מה משנה שם.',
  look: { a: 'נכון! השמש מחממת ישר את הילד.', b: 'נכון! הסוכך עוצר את השמש.', c: 'נכון! הרוח מקררת את הגוף.' },
  wrong: { a: 'הסתכלו למעלה: מה מגיע ישר לתחנה א׳?', b: 'מה יש מעל תחנה ב׳?', c: 'שימו לב לדגל: מה גורם לו להתנופף?' },
  more: 'עכשיו תחנה אחרת.'
};
const CAUSE = { a: 'sun', b: 'shade', c: 'wind' };
const P2 = 'בוקר, 9:00. געו בספסל המוצל.';
const S2 = {
  good: 'נכון! כאן בצל.',
  next: 'בחרו את השעה הבאה.',
  guess: 'השמש זזה. איפה יהיה הצל? געו בספסל.',
  right: 'ניחשתם נכון!',
  ran: 'הצל ברח למקום אחר! מצאו אותו.',
  miss: { sun: 'השמש מגיעה לספסל הזה עכשיו.', back: 'נסו קודם את השעה הבאה.' }
};
const P3 = 'שנו שמש וצל. מה קורה בחליפה?';
const S3 = {
  outside: 'בחוץ השתנה מאוד. בחליפה עדיין נוח.',
  prompt2: 'עכשיו עובדים קשה. מה יקרה?',
  surprise: { sun: 'בחליפה מתחמם! הגוף עצמו מייצר חום.', shade: 'גם בצל מתחמם! הגוף עצמו מייצר חום.' },
  miss: { same: 'נסו גם את האפשרות השנייה.' }
};

export default {
  id: 'cool-comfort',
  layout: 'ref',
  domain: 'cool',
  domainName: 'חימום וקירור',
  title: 'נוחות בימי חום וקור',
  article: 'cool-comfort.html',
  domainHub: 'challenge-cool.html',
  sourceUrl: 'https://ntrs.nasa.gov/citations/20160005252',
  stages: [
    // 1. המשימה
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/cool-comfort/scene.webp', imageSmall: 'assets/cool-comfort/scene-640.webp',
      from: 'יום ספורט בבית הספר',
      quoteSpeaker: 'לין',
      quoteOverlay: true,
      quote: '״איי, זה חם!״',
      lines: ['יום ספורט. לפני שעה לין ישבה כאן בנוחות.', 'הספסל לא זז. מה השתנה?'],
      mission: 'המשימה שלכם: לגלות למה כל תחנה מרגישה אחרת.',
      cta: 'יוצאים לחצר'
    } }] },

    // 2. ניסוי ראשון: שלוש תחנות שנראות אותו דבר
    { steps: [{ mechanic: 'sim', config: {
      play: 'comfort-stations',
      title: 'שלוש תחנות המתנה',
      goal: 'הילדים מרגישים אחרת. מי צודק?',
      scene: yardScene, update: yardUpdate,
      init: { felt: [], measured: false, sel: null, look: [], words: S1.words },
      hits: ['a', 'b', 'c'].map(key => ({ k: key, area: STATIONS[key], label: { a: 'תחנה א׳', b: 'תחנה ב׳, מתחת לסוכך', c: 'תחנה ג׳, ליד הדגל' }[key], pressed: s => s.sel === key })),
      controls: [
        { c: 'measure', label: 'מודדים את האוויר', icon: 'thermo', primary: true, show: s => s.felt.length === 3 && !s.measured },
        { c: 'cause', type: 'seg', label: 'מה משנה כאן?', icon: 'search', options: [{ v: 'sun', label: 'שמש ישירה' }, { v: 'shade', label: 'צל' }, { v: 'wind', label: 'רוח' }], show: s => s.measured && !!s.sel && !s.look.includes(s.sel) }
      ],
      prompt: 'געו בכל תחנה. מה מרגישים שם?',
      coach: 'k:a',
      say: S1,
      act(s, a, t) {
        if (a.k && !s.measured) {
          if (!s.felt.includes(a.k)) s.felt.push(a.k);
          if (s.felt.length === 3) return { toast: t.feel[a.k], prompt: 'שלושה דיווחים שונים. מודדים!' };
          return { toast: t.feel[a.k] };
        }
        if (a.c === 'measure') { s.measured = true; return { toast: ['hint', t.measured, 4200], prompt: t.prompt2, play: 'find' }; }
        if (a.k) { s.sel = a.k; return s.look.includes(a.k) ? { toast: ['info', t.look[a.k]] } : {}; }
        if (a.c === 'cause') {
          if (a.v !== CAUSE[s.sel]) return { toast: ['info', t.wrong[s.sel], 3200] };
          s.look.push(s.sel);
          const done = s.look.includes('a') && s.look.includes('c');
          return { toast: ['good', t.look[s.sel], 3400], prompt: done ? null : t.more, done, play: 'find' };
        }
      },
      hints: {
        feel: ['געו בכל אחת משלוש התחנות.', 'מה אומרים הילדים בכל תחנה?'],
        measure: ['לחצו על ״מודדים את האוויר״.', 'שלושה ילדים, שלוש תחושות. איך נדע מה באמת חם?'],
        pick: ['געו בתחנה א׳ או בתחנה ג׳.', 'באיזו תחנה הכי חם, ובאיזו הכי קר?'],
        cause: ['בחרו מה משנה את התחושה בתחנה הזאת.']
      },
      hint(s) {
        const H = this.hints;
        if (!s.measured && s.felt.length < 3) return [H.feel[0], `k:${['a', 'b', 'c'].find(x => !s.felt.includes(x))}`, H.feel[1]];
        if (!s.measured) return [H.measure[0], 'c:measure', H.measure[1]];
        if (!s.sel || s.look.includes(s.sel)) return [H.pick[0], s.look.includes('a') ? 'k:c' : 'k:a', H.pick[1]];
        return [H.cause[0], 'c:cause', this.say.wrong[s.sel]];
      },
      conclusion: 'אותו אוויר, תחושה שונה: שמש ישירה ורוח משנות.',
      rememberKey: 'stations',
      discovery: { id: 'stations', icon: 'thermo', text: 'מדחום אחד לא מספר הכול.' },
      paths: [
        { name: 'reject wind as the cause at the sunny station', demo: [{ k: 'a' }, { k: 'b' }, { k: 'c' }, { c: 'measure' }, { k: 'a' }, { c: 'cause', v: 'wind' }, { toast: /מה מגיע ישר/ }, { c: 'cause', v: 'sun' }, { toast: /השמש מחממת/ }] },
        { name: 'recognize the shaded station', demo: [{ k: 'a' }, { k: 'b' }, { k: 'c' }, { c: 'measure' }, { k: 'b' }, { c: 'cause', v: 'shade' }, { toast: /הסוכך עוצר/ }] }
      ],
      demo: [{ k: 'a' }, { k: 'b' }, { k: 'c' }, { shot: '02a-felt' }, { c: 'measure' }, { toast: /אותו חום/, what: 'the air is almost the same' }, { k: 'a' }, { c: 'cause', v: 'sun' }, { k: 'c' }, { c: 'cause', v: 'wind' }]
    } }] },

    // 3. ניסוי שני: הצל בורח
    { steps: [{ mechanic: 'sim', config: {
      play: 'comfort-shadow',
      title: 'הצל בורח',
      goal: 'הספסל לא זז. מה כן זז?',
      scene: shadowScene, update: shadowUpdate,
      init: { t: 0, shown: true, picked: [false, false, false] },
      hits: ['wall', 'tree', 'east'].map(key => ({ k: key, area: BENCHES[key], label: { wall: 'הספסל ליד הקיר', tree: 'הספסל מתחת לעץ', east: 'הספסל בצד השני של הקיר' }[key] })),
      controls: [{ c: 't', type: 'seg', label: 'שעה', icon: 'clock', options: [{ v: 0, label: '9:00' }, { v: 1, label: '12:00' }, { v: 2, label: '15:00' }], off: s => !s.picked[s.t] || s.picked.every(Boolean) }],
      readout: s => ({ icon: 'sun', label: 'הספסל של הבוקר', value: !s.shown ? '?' : s.t === 0 ? 'בצל' : 'בשמש', tone: !s.shown ? '' : s.t === 0 ? 'cool' : 'warm' }),
      prompt: P2,
      say: S2,
      act(s, a, t) {
        if (a.c === 't') {
          if (a.v !== s.t + 1) return { toast: ['info', t.miss.back] };
          s.t = a.v; s.shown = false;
          return { prompt: t.guess };
        }
        if (!s.shown) {
          // the guess: the shadows appear only after the child picks a bench
          s.shown = true;
          if (a.k !== shadeAt(s.t)) return { toast: ['hint', t.ran, 3600], prompt: t.ran, play: 'tap' };
          s.picked[s.t] = true;
          if (s.picked.every(Boolean)) return { toast: ['good', t.right], done: true, play: 'find' };
          return { toast: ['good', t.right], prompt: t.next, play: 'find' };
        }
        if (a.k === shadeAt(s.t)) {
          s.picked[s.t] = true;
          if (s.picked.every(Boolean)) return { toast: ['good', t.good], done: true, play: 'find' };
          return { toast: ['good', t.good], prompt: t.next, play: 'good' };
        }
        return { toast: ['oops', t.miss.sun], play: 'oops' };
      },
      hints: {
        guess: ['געו בספסל שלדעתכם יהיה בצל.', 'איפה השמש עכשיו? לאיזה צד של הקיר ושל העץ היא לא מגיעה?'],
        pick: ['חפשו את הצל הכהה על הקרקע.', 'איפה הקרקע כהה יותר?'],
        time: ['בחרו את השעה הבאה.', 'מה יקרה לצל בשעה הבאה?']
      },
      hint(s) { const H = this.hints; return !s.shown ? [H.guess[0], null, H.guess[1]] : s.picked[s.t] ? [H.time[0], 'c:t', H.time[1]] : [H.pick[0], `k:${shadeAt(s.t)}`, H.pick[1]]; },
      conclusion: 'הצל זז עם השמש, תמיד לצד השני.',
      rememberKey: 'shadow',
      discovery: { id: 'shadow', icon: 'sun', text: 'מקום מוצל בבוקר יכול להיות בשמש בצהריים.' },
      paths: [{ name: 'skip an hour', demo: [{ k: 'wall' }, { c: 't', v: 2 }, { toast: /נסו קודם/ }] }],
      demo: [{ k: 'wall' }, { c: 't', v: 1 }, { shot: '03a-guess' }, { k: 'east' }, { toast: /הצל ברח/, what: 'a wrong guess: the shade ran elsewhere' }, { k: 'tree' }, { c: 't', v: 2 }, { k: 'east' }, { toast: /ניחשתם/, what: 'the afternoon guess is right' }]
    } }] },

    // 4. מה חשוב?
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'איפה לחכות עם הקבוצה?',
      goal: 'מה המדריכה צריכה?',
      scene: groupScene, update: groupUpdate,
      prompt: 'נסו את שתיהן.',
      think: 'מה קורה לקבוצה בצהריים, בכל אפשרות?',
      options: [
        { id: 'stay', label: 'תחנה אחת כל היום', result: 'פשוט. אבל בצהריים התחנה לוהטת.', effect: 'stay', icon: 'sun' },
        { id: 'move', label: 'עוברים לפי השעה', result: 'נעים יותר. אבל צריך לדעת מתי ולאן.', effect: 'move', icon: 'clock' }
      ],
      need: { q: 'מה יעזור למדריכה?', think: 'מה חסר למדריכה בשתי האפשרויות?', hint: 'בחרו את מה שעוזר בשני המקרים.', options: [
        { label: 'לשאול ילד אחד', why: 'כל ילד מרגיש אחרת.' },
        { label: 'תחנה אחת לכל היום', why: 'בצהריים הצל בורח.' },
        { label: 'לדעת איפה ומתי נעים', ok: true, why: 'כך יודעים לאן ללכת בכל שעה.' }
      ] },
      conclusion: 'המדריכה צריכה לדעת איפה ומתי נעים בחצר.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'צריך מידע, לא תחושה של אחד.' }
    } }] },

    // 5. שדר מהחלל
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל: שמש, צל, וגוף שעובד.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים להליכת חלל…',
      story: 'אסטרונאוט יוצא לתקן משהו. בחוץ אין אוויר.',
      console: { kind: 'sim', play: 'comfort-suit', title: 'חיישני החליפה',
        scene: suitScene, update: suitUpdate,
        init: { sun: true, work: false, outs: ['sun'] },
        controls: [
          { c: 'sun', type: 'seg', label: 'בחוץ', icon: 'sun', options: [{ v: 1, label: 'שמש' }, { v: 0, label: 'צל' }] },
          { c: 'work', type: 'seg', label: 'האסטרונאוט', icon: 'person', options: [{ v: 0, label: 'נח' }, { v: 1, label: 'עובד קשה' }], off: s => s.outs.length < 2 }
        ],
        prompt: P3,
        say: S3,
        act(s, a, t) {
          if (a.c === 'sun') {
            s.sun = !!a.v;
            const key = s.sun ? 'sun' : 'shade';
            const fresh = !s.outs.includes(key);
            if (fresh) s.outs.push(key);
            return fresh && s.outs.length === 2 ? { toast: ['info', t.outside, 3400], prompt: t.prompt2 } : {};
          }
          if (a.c === 'work') {
            s.work = !!a.v;
            return s.work ? { toast: ['hint', t.surprise[s.sun ? 'sun' : 'shade'], 3800], play: 'oops', done: true } : { toast: ['info', t.miss.same] };
          }
        },
        hints: { out: ['נסו גם ״צל״ וגם ״שמש״.', 'מה עוד יכול להשתנות בחוץ?'], work: ['לחצו ״עובד קשה״.', 'מה עוד, חוץ מהשמש, יכול לחמם את החליפה?'] },
        hint(s) { const H = this.hints; return s.outs.length < 2 ? [H.out[0], 'c:sun', H.out[1]] : [H.work[0], 'c:work', H.work[1]]; },
        demo: [{ c: 'sun', v: 0 }, { c: 'sun', v: 1 }, { shot: '05a-console' }, { c: 'work', v: 1 }, { toast: /הגוף עצמו/, what: 'the body warms the suit' }] },
      where: 'בחוץ שמש וצל, ובפנים הגוף מחמם.',
      trueTag: 'זה קורה באמת',
      trueStory: 'מתחת לחליפת החלל לובשים בגד עם צינורות דקים. מים קרים זורמים בהם ומוציאים את החום של הגוף.',
      source: 'מקור: NASA, בגד הקירור של חליפת החלל',
      promptBridge: 'מה בחצר ומה בחלל זו אותה בעיה? חברו.',
      bridgeQ: 'החצר והחלל: אותה חידה',
      earthHead: 'בחצר', earthHeadIcon: 'sun',
      spaceHead: 'בהליכת חלל',
      pairs: [
        { id: 'sun', earth: 'תחנה א׳, בשמש ישירה', earthIcon: 'sun', space: 'צד החליפה מול השמש', spaceIcon: 'thermo', why: 'השמש מחממת ישר.' },
        { id: 'shade', earth: 'הצל שבורח בחצר', earthIcon: 'clock', space: 'שמש וצל בכל הקפה', spaceIcon: 'satellite', why: 'התנאים משתנים עם הזמן.' }
      ],
      decoys: [{ space: 'רוח קרירה בחוץ', spaceIcon: 'cloud', why: 'בחלל אין אוויר, ולכן אין רוח.' }],
      sparkTitle: 'ומה עם לין?',
      spark: 'בחלל מבינים קודם מאיפה בא החום. ובחצר של לין?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, הנוחות תלויה בחוץ ובגוף.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'המדריכים צריכים לדעת איפה ומתי נעים לחכות, כי שמש, צל ורוח משתנים.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'ללין, לחברים ולמדריכה.' },
        { icon: 'search', label: 'מה מקשה?', text: 'התנאים משתנים, וכל אחד מרגיש אחרת.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'מידע על מקומות ושעות.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'בבוקר הספסל בצל, ובצהריים בשמש. מה תרצו לברר?',
      ask: ['הצל זז כך גם בחורף?', 'איפה בחצר הכי הרבה רוח?', 'מתי הכי חם בחצר?'],
      hint: 'הסבירו לחבר: למה אותו ספסל מרגיש אחרת בכל שעה?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

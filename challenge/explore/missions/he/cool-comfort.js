// מרחב חקר: נוחות בימי חום וקור. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/cool-comfort.html (״נוחות בימי חום וקור״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · שלוש תחנות (מרגישים, מודדים, מסתכלים מקרוב) · הצל בורח (שעה אחרי שעה) · מה חשוב? · שדר מהחלל (חליפת חלל) · האתגר נחשף.
import { yardScene, yardUpdate, STATIONS, shadowScene, shadowUpdate, BENCHES, shadeAt, groupScene, groupUpdate, suitScene, suitUpdate } from '../../art/cool-comfort.js';
import { stationScene } from '../../space/art.js';

const S1 = {
  feel: { a: '״אצלי לוהט!״', b: '״אצלי נעים.״', c: '״אצלי קר בגלל הרוח!״' },
  words: { a: 'לוהט!', b: 'נעים', c: 'קר!' },
  measured: 'הפתעה! באוויר כמעט אותו חום. אז למה מרגישים אחרת?',
  prompt2: 'הסתכלו מקרוב: געו בתחנה הלוהטת ובתחנה הקרה.',
  look: { a: 'השמש מחממת ישר את הילדה ואת הספסל.', b: 'צל, ואין רוח חזקה.', c: 'רוח חזקה נושבת כאן ומקררת את הגוף.' },
  miss: {}
};
const S2 = {
  prompt0: 'בוקר, 9:00. איפה בצל? געו בספסל המוצל.',
  good: 'נכון! כאן בצל.',
  next: 'בחרו את השעה הבאה.',
  surprise: 'הצל ברח! הספסל של הבוקר עכשיו בשמש.',
  where: 'איפה בצל עכשיו? געו בספסל.',
  miss: { sun: 'השמש מגיעה לספסל הזה עכשיו.', back: 'נסו קודם את השעה הבאה.' }
};
const S3 = {
  prompt: 'שנו שמש וצל. מה קורה בתוך החליפה?',
  outside: 'בחוץ השתנה מאוד. בתוך החליפה עדיין נוח.',
  prompt2: 'עכשיו האסטרונאוט עובד קשה. מה יקרה?',
  surprise: 'גם בצל, הגוף עצמו מחמם את החליפה!',
  miss: { same: 'נסו גם את האפשרות השנייה.' }
};

export default {
  id: 'cool-comfort',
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
      from: 'שדר מהחצר',
      quote: '״איי, זה חם!״',
      lines: ['לפני שעה לין ישבה כאן בנוחות.', 'הספסל לא זז. אז מה השתנה?'],
      mission: 'המשימה שלכם: לגלות מה גורם לתחנות להרגיש אחרת.',
      cta: 'יוצאים לחצר'
    } }] },

    // 2. ניסוי ראשון: שלוש תחנות שנראות אותו דבר
    { steps: [{ mechanic: 'sim', config: {
      play: 'comfort-stations',
      title: 'שלוש תחנות המתנה',
      goal: 'הילדים מדווחים דברים שונים. מי צודק?',
      scene: yardScene, update: yardUpdate,
      init: { felt: [], measured: false, look: [], words: S1.words },
      hits: ['a', 'b', 'c'].map(key => ({ k: key, area: STATIONS[key], label: { a: 'תחנה א׳', b: 'תחנה ב׳, מתחת לסוכך', c: 'תחנה ג׳, ליד הדגל' }[key] })),
      controls: [{ c: 'measure', label: 'מודדים את האוויר', icon: 'thermo', primary: true, show: s => s.felt.length === 3 && !s.measured }],
      prompt: 'געו בכל תחנה. מה מרגישים שם?',
      coach: 'k:a',
      say: S1,
      act(s, a, t) {
        if (a.k && !s.measured) {
          if (!s.felt.includes(a.k)) s.felt.push(a.k);
          if (s.felt.length === 3) return { toast: t.feel[a.k], prompt: 'שלושה דיווחים שונים. מודדים!', coach: 'c:measure' };
          return { toast: t.feel[a.k] };
        }
        if (a.c === 'measure') { s.measured = true; return { toast: ['hint', t.measured, 4200], prompt: t.prompt2, play: 'find' }; }
        if (a.k) {
          if (!s.look.includes(a.k)) s.look.push(a.k);
          const done = s.look.includes('a') && s.look.includes('c');
          return { toast: ['good', t.look[a.k], 3400], done, play: 'find' };
        }
      },
      hints: { feel: 'געו בכל אחת משלוש התחנות.', measure: 'לחצו על ״מודדים את האוויר״.', look: 'געו בתחנה א׳ ובתחנה ג׳.' },
      hint(s) { const H = this.hints; return !s.measured && s.felt.length < 3 ? [H.feel, `k:${['a', 'b', 'c'].find(x => !s.felt.includes(x))}`] : !s.measured ? [H.measure, 'c:measure'] : [H.look, s.look.includes('a') ? 'k:c' : 'k:a']; },
      conclusion: 'אותו אוויר, תחושה שונה: שמש ישירה, משטח חם ורוח משנים.',
      rememberKey: 'stations',
      discovery: { id: 'stations', icon: 'thermo', text: 'מדחום אחד לא מספר הכול: שמש, משטח ורוח משנים את התחושה.' },
      demo: [{ k: 'a' }, { k: 'b' }, { k: 'c' }, { shot: '02a-felt' }, { c: 'measure' }, { toast: /הפתעה/, what: 'the air is almost the same' }, { k: 'a' }, { k: 'c' }]
    } }] },

    // 3. ניסוי שני: הצל בורח
    { steps: [{ mechanic: 'sim', config: {
      play: 'comfort-shadow',
      title: 'הצל בורח',
      goal: 'הספסל לא זז. מה כן זז?',
      scene: shadowScene, update: shadowUpdate,
      init: { t: 0, picked: [false, false, false] },
      hits: ['wall', 'tree', 'east'].map(key => ({ k: key, area: BENCHES[key], label: { wall: 'הספסל ליד הקיר', tree: 'הספסל מתחת לעץ', east: 'הספסל בצד השני של הקיר' }[key] })),
      controls: [{ c: 't', type: 'seg', label: 'שעה', icon: 'clock', options: [{ v: 0, label: '9:00' }, { v: 1, label: '12:00' }, { v: 2, label: '15:00' }], off: s => !s.picked[s.t] || s.picked.every(Boolean) }],
      readout: s => ({ icon: 'sun', label: 'הספסל של הבוקר', value: s.t === 0 ? 'בצל' : 'בשמש', tone: s.t === 0 ? 'cool' : 'warm' }),
      prompt: S2.prompt0,
      coach: 'k:wall',
      say: S2,
      act(s, a, t) {
        if (a.c === 't') {
          if (a.v !== s.t + 1) return { toast: ['info', t.miss.back] };
          s.t = a.v;
          return s.t === 1 ? { toast: ['hint', t.surprise, 3800], prompt: t.where, play: 'oops' } : { prompt: t.where };
        }
        if (a.k === shadeAt(s.t)) {
          s.picked[s.t] = true;
          if (s.picked.every(Boolean)) return { toast: ['good', t.good], done: true, play: 'find' };
          return { toast: ['good', t.good], prompt: t.next, coach: 'c:t', play: 'good' };
        }
        return { toast: ['oops', t.miss.sun], play: 'oops' };
      },
      hints: { pick: 'חפשו את הצל הכהה על הקרקע.', time: 'בחרו את השעה הבאה.' },
      hint(s) { return s.picked[s.t] ? [this.hints.time, 'c:t'] : [this.hints.pick, `k:${shadeAt(s.t)}`]; },
      conclusion: 'הצל זז במשך היום. מקום נעים בבוקר יכול להיות חם בצהריים.',
      rememberKey: 'shadow',
      discovery: { id: 'shadow', icon: 'sun', text: 'התנאים במקום אחד משתנים במשך היום, גם כשאיש לא זז.' },
      demo: [{ k: 'east' }, { toast: /שמש/, what: 'the sunny bench is not shaded' }, { k: 'wall' }, { c: 't', v: 1 }, { toast: /הצל ברח/, what: 'the shade ran away' }, { k: 'tree' }, { c: 't', v: 2 }, { shot: '03a-afternoon' }, { k: 'east' }]
    } }] },

    // 4. מה חשוב?
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'איפה לחכות עם הקבוצה?',
      goal: 'מה המדריכה צריכה לדעת?',
      scene: groupScene, update: groupUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'stay', label: 'תחנה אחת כל היום', result: 'פשוט לזכור. אבל בצהריים התחנה לוהטת.', effect: 'stay', icon: 'sun' },
        { id: 'move', label: 'עוברים לפי השעה', result: 'נעים יותר. אבל צריך לדעת מתי ולאן לעבור.', effect: 'move', icon: 'clock' }
      ],
      conclusion: 'המדריכה צריכה לדעת איפה ומתי התנאים משתנים, בלי לעמוד בכל מקום.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'המדריכה צריכה מידע על מקומות ושעות, לא תחושה של ילד אחד.' }
    } }] },

    // 5. שדר מהחלל
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל יש שמש וצל, וגם גוף שעובד.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים להליכת חלל…',
      story: 'אסטרונאוט יוצא מהתחנה לתקן משהו. בחוץ אין אוויר.',
      console: { kind: 'sim', play: 'comfort-suit', title: 'חיישני החליפה',
        scene: suitScene, update: suitUpdate,
        init: { sun: true, work: false, outs: ['sun'] },
        controls: [
          { c: 'sun', type: 'seg', label: 'בחוץ', icon: 'sun', options: [{ v: 1, label: 'שמש' }, { v: 0, label: 'צל' }] },
          { c: 'work', type: 'seg', label: 'האסטרונאוט', icon: 'person', options: [{ v: 0, label: 'נח' }, { v: 1, label: 'עובד קשה' }], off: s => s.outs.length < 2 }
        ],
        prompt: S3.prompt, coach: 'c:sun',
        say: S3,
        act(s, a, t) {
          if (a.c === 'sun') {
            s.sun = !!a.v;
            const key = s.sun ? 'sun' : 'shade';
            if (!s.outs.includes(key)) s.outs.push(key);
            return s.outs.length === 2 && !s.work ? { toast: ['info', t.outside, 3400], prompt: t.prompt2, coach: 'c:work' } : {};
          }
          if (a.c === 'work') {
            s.work = !!a.v;
            return s.work ? { toast: ['hint', t.surprise, 3800], play: 'oops', done: true } : { toast: ['info', t.miss.same] };
          }
        },
        hints: { out: 'לחצו ״צל״ ואחר כך ״שמש״.', work: 'לחצו ״עובד קשה״.' },
        hint(s) { return s.outs.length < 2 ? [this.hints.out, 'c:sun'] : [this.hints.work, 'c:work']; },
        demo: [{ c: 'sun', v: 0 }, { c: 'sun', v: 1 }, { shot: '05a-console' }, { c: 'work', v: 1 }, { toast: /הגוף/, what: 'the body warms the suit' }] },
      where: 'בחוץ שמש וצל מתחלפים, ובפנים גם הגוף מחמם.',
      trueTag: 'זה קורה באמת',
      trueStory: 'בהליכת חלל, מתחת לחליפה לובשים בגד עם צינורות דקים. מים קרים זורמים בהם ומוציאים את החום שהגוף מייצר בזמן עבודה קשה. מהנדסי NASA חקרו קודם מאיפה מגיע החום.',
      source: 'מקור: NASA, בגד הקירור של חליפת החלל',
      promptBridge: 'מה דומה? געו בכל דבר מהחצר.',
      bridgeQ: 'החצר והחלל: אותה חידה',
      earthHead: 'בחצר', earthHeadIcon: 'sun',
      spaceHead: 'בהליכת חלל',
      pairs: [
        { id: 'run', earth: 'ילדים שהגיעו אחרי ריצה', earthIcon: 'person', space: 'אסטרונאוט שעובד קשה', spaceIcon: 'thermo', why: 'הגוף עצמו מייצר חום.' },
        { id: 'shade', earth: 'הצל שזז בחצר', earthIcon: 'sun', space: 'שמש וצל בכל הקפה', spaceIcon: 'satellite', why: 'התנאים בחוץ מתחלפים.' }
      ],
      sparkTitle: 'ומה עם לין?',
      spark: 'בחלל קודם מבינים מאיפה בא החום. מה תרצו לבדוק בחצר?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, הנוחות תלויה בתנאים בחוץ ובמה שהגוף עושה.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'המדריכים צריכים לדעת איפה ומתי נעים לחכות בחצר, כי שמש, צל ורוח משתנים במשך היום.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'ללין, לחברים ולמדריכה ביום הספורט.' },
        { icon: 'search', label: 'מה מקשה?', text: 'התנאים משתנים, וכל אחד מרגיש אחרת.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'מידע על מקומות ושעות, לא תחושה של אחד.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה אותו ספסל מרגיש אחרת בכל שעה?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

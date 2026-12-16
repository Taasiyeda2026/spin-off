// מרחב חקר: אוכל בדרכים. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/cool-food.html (״אוכל בדרכים״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · הנסיעה (מדידה בסוף מול רישום לאורך הדרך) · שני ארגזים זהים · מה חשוב? · שדר מהחלל (שרשרת הקור) · האתגר נחשף.
import { tripScene, tripUpdate, TRIP, boxScene, boxUpdate, BOXES, waitScene, waitUpdate, stowScene, stowUpdate, LEGS } from '../../art/cool-food.js';
import { stationScene } from '../../space/art.js';

const S1 = {
  cabin: 'בתא הנוסעים: 22°. המזגן מקרר.',
  hold: 'בתא המטען: 26°. אותו אוטובוס, מקום אחר!',
  drive: 'נוסעים. בודקים בסוף הדרך.',
  end: 'הגענו. בארגז 23°. נראה בסדר.',
  again: 'נוסעים שוב, והפעם רושמים כל הדרך.',
  surprise: 'הפתעה! בפקק היה 33°. בסוף רואים רק 23°.',
  miss: { first: 'קודם בדקו את שני המקומות באוטובוס.' }
};
const S2 = {
  prompt: 'שני ארגזים, נראים אותו דבר. פתחו את ארגז א׳ כדי להוציא ציוד.',
  open: 'נכנס אוויר חם.',
  door: 'ארגז א׳ עומד עכשיו ליד הדלת, בשמש.',
  reveal: 'הפתעה! ארגז א׳: 28°. ארגז ב׳: 21°. מבחוץ לא רואים את זה.',
  miss: { b: 'את ארגז ב׳ לא פותחים. משאירים אותו להשוואה.' }
};
const S3 = {
  prompt: 'דגימה קפואה עוברת דרך ארוכה. געו בכל שלב.',
  leg: { launch: 'בשיגור: בתיק קירור. רושמים: קר.', station: 'בתחנה: במקפיא. רושמים: קר.', capsule: 'בחזרה: בתיק קירור. רושמים: קר.', land: 'בנחיתה: ברכב קירור. רושמים: קר.' },
  gap: 'במעבר הזה אין רישום! מה קרה לדגימה כאן? אי אפשר לדעת.',
  miss: { more: 'קודם געו בשלבים אחרים בדרך.' }
};

export default {
  id: 'cool-food',
  domain: 'cool',
  domainName: 'חימום וקירור',
  title: 'אוכל בדרכים',
  article: 'cool-food.html',
  domainHub: 'challenge-cool.html',
  sourceUrl: 'https://www.nasa.gov/wp-content/uploads/2015/07/coldstowage-ec7.pdf',
  stages: [
    // 1. המשימה
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/cool-food/scene.webp', imageSmall: 'assets/cool-food/scene-640.webp',
      from: 'שדר מהאוטובוס',
      quote: '״אבל איפה נמצאת עכשיו הארוחה שלנו?״',
      lines: ['האוטובוס תקוע בפקק.', 'הארוחות מחכות בתא המטען.'],
      mission: 'המשימה שלכם: לגלות מה עובר על האוכל בדרך.',
      cta: 'עולים לאוטובוס'
    } }] },

    // 2. ניסוי ראשון: הנסיעה
    { steps: [{ mechanic: 'sim', config: {
      play: 'food-trip',
      title: 'הנסיעה',
      goal: 'האם מספר אחד בסוף מספר מה קרה?',
      scene: tripScene, update: tripUpdate,
      init: { seg: 0, seen: [], log: false, opened: false, runs: 0 },
      hits: [
        { k: 'cabin', area: TRIP.cabin, label: 'תא הנוסעים', show: s => s.runs === 0 && s.seg === 0 },
        { k: 'hold', area: TRIP.hold, label: 'תא המטען', show: s => s.runs === 0 && s.seg === 0 }
      ],
      controls: [
        { c: 'go', label: 'נוסעים', icon: 'arrow', primary: true, show: s => s.seen.length === 2 && s.runs === 0 && s.seg === 0 },
        { c: 'again', label: 'נוסעים שוב, עם רישום', icon: 'replay', primary: true, show: s => s.opened && !s.log }
      ],
      prompt: 'איפה הארוחות? געו בתא הנוסעים ובתא המטען.',
      coach: 'k:cabin',
      say: S1,
      act(s, a, t) {
        if (a.k === '_seg') {
          s.seg += 1;
          if (s.seg < 3) return { after: [1300, { k: '_seg' }], lock: true, silent: true };
          if (s.runs === 1) { s.opened = true; return { toast: ['info', t.end, 3000], prompt: 'אבל מה קרה בדרך?', coach: 'c:again' }; }
          return { toast: ['hint', t.surprise, 4200], play: 'find', done: true };
        }
        if (a.k) {
          if (!s.seen.includes(a.k)) s.seen.push(a.k);
          return { toast: ['info', t[a.k], 3000], coach: s.seen.length === 2 ? 'c:go' : null };
        }
        if (a.c === 'go') { s.runs = 1; return { prompt: t.drive, after: [1300, { k: '_seg' }], lock: true }; }
        if (a.c === 'again') { s.log = true; s.seg = 0; s.runs = 2; return { prompt: t.again, after: [1300, { k: '_seg' }], lock: true }; }
      },
      hints: { look: 'געו בתא הנוסעים ובתא המטען.', go: 'לחצו ״נוסעים״.', again: 'לחצו ״נוסעים שוב, עם רישום״.' },
      hint(s) { const H = this.hints; return s.seen.length < 2 ? [H.look, s.seen.includes('cabin') ? 'k:hold' : 'k:cabin'] : s.opened ? [H.again, 'c:again'] : [H.go, 'c:go']; },
      conclusion: 'מדידה אחת בסוף לא מספרת מה קרה בדרך.',
      rememberKey: 'trip',
      discovery: { id: 'trip', icon: 'clock', text: 'מה שקרה בדרך חשוב לא פחות מהמספר בסוף.' },
      demo: [{ k: 'cabin' }, { k: 'hold' }, { c: 'go' }, { wait: 300 }, { toast: /הגענו/, what: 'the end looks fine' }, { shot: '02a-end' }, { c: 'again' }, { wait: 300 }, { toast: /הפתעה/, what: 'the log shows the hot jam' }]
    } }] },

    // 3. ניסוי שני: שני ארגזים זהים
    { steps: [{ mechanic: 'sim', config: {
      play: 'food-boxes',
      title: 'אותו ארגז, תנאים אחרים',
      goal: 'שני ארגזים נראים זהים. האם גם בפנים?',
      scene: boxScene, update: boxUpdate,
      init: { opens: 0, lidOpen: false, door: false, reveal: false, ta: 21 },
      hits: [
        { k: 'a', area: s => s.door ? [100, 190, 260, 230] : BOXES.a, label: 'ארגז א׳', show: s => !s.reveal },
        { k: 'b', area: BOXES.b, label: 'ארגז ב׳', show: s => !s.reveal }
      ],
      controls: [
        { c: 'door', label: '10 דקות ליד הדלת', icon: 'sun', show: s => s.opens >= 2 && !s.door },
        { c: 'check', label: 'מודדים בשני הארגזים', icon: 'thermo', primary: true, show: s => s.door && !s.reveal }
      ],
      readout: s => ({ icon: 'replay', label: 'ארגז א׳ נפתח', value: `${s.opens} פעמים`, tone: s.opens ? 'warn' : '' }),
      prompt: S2.prompt,
      coach: 'k:a',
      say: S2,
      act(s, a, t) {
        if (a.k === 'a') {
          if (s.lidOpen) return;
          s.lidOpen = true; s.opens += 1; s.ta += 1.5;
          return { toast: ['info', t.open, 1600], after: [900, { k: '_close' }], lock: true };
        }
        if (a.k === '_close') { s.lidOpen = false; return s.opens >= 2 && !s.door ? { coach: 'c:door', silent: true } : { silent: true }; }
        if (a.k === 'b') return { toast: ['info', t.miss.b], play: 'oops' };
        if (a.c === 'door') { s.door = true; s.ta += 4; return { toast: ['info', t.door], coach: 'c:check' }; }
        if (a.c === 'check') { s.reveal = true; s.ta = 28; return { toast: ['hint', t.reveal, 4200], play: 'find', done: true }; }
      },
      hints: { open: 'געו בארגז א׳ כדי לפתוח אותו.', door: 'לחצו ״10 דקות ליד הדלת״.', check: 'לחצו ״מודדים בשני הארגזים״.' },
      hint(s) { const H = this.hints; return s.opens < 2 ? [H.open, 'k:a'] : !s.door ? [H.door, 'c:door'] : [H.check, 'c:check']; },
      conclusion: 'שני ארגזים שנראים זהים יכולים לעבור דברים שונים בפנים.',
      rememberKey: 'boxes',
      discovery: { id: 'boxes', icon: 'search', text: '״הכול היה בארגז״ לא מספר מה עבר על האוכל.' },
      demo: [{ k: 'a', pause: 1300 }, { k: 'b' }, { k: 'a', pause: 1300 }, { c: 'door' }, { shot: '03a-door' }, { c: 'check' }, { toast: /הפתעה/, what: 'the boxes differ inside' }]
    } }] },

    // 4. מה חשוב?
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'הדרך מתארכת. מה עושים?',
      goal: 'מה המדריכה צריכה לדעת?',
      scene: waitScene, update: waitUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'open', label: 'פותחים ובודקים עכשיו', result: 'יודעים מה קורה עכשיו. אבל כל פתיחה מכניסה אוויר חם.', effect: 'open', icon: 'thermo' },
        { id: 'wait', label: 'מחכים להפסקה', result: 'הארגז סגור. אבל לא יודעים מה קורה בפנים.', effect: 'wait', icon: 'clock' }
      ],
      conclusion: 'המבוגרים צריכים לדעת מה עבר על האוכל לאורך הדרך, בלי לפתוח כל הזמן.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'צריך לדעת מה קרה לאורך הזמן, ולמסור את זה למבוגר האחראי.' }
    } }] },

    // 5. שדר מהחלל
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, משהו קר עושה דרך ארוכה.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למחסן הקירור של התחנה…',
      story: 'דגימות מדע בתחנה צריכות להישאר קרות כל הדרך הביתה.',
      console: { kind: 'sim', play: 'food-stowage', title: 'מסע הדגימה',
        scene: stowScene, update: stowUpdate,
        init: { seen: [] },
        hits: LEGS.map(l => ({ k: l.k, area: [l.x - 70, [150, 92, 128, 148, 165][LEGS.indexOf(l)] - 70, 140, 140], label: { launch: 'שיגור', station: 'בתחנת החלל', gap: 'המעבר מהתחנה לחללית החוזרת', capsule: 'החללית החוזרת', land: 'נחיתה' }[l.k] })),
        prompt: S3.prompt, coach: 'k:launch',
        say: S3,
        act(s, a, t) {
          if (a.k === 'gap') {
            if (s.seen.length < 2) return { toast: ['info', t.miss.more] };
            if (!s.seen.includes('gap')) s.seen.push('gap');
            return { toast: ['hint', t.gap, 4000], play: 'oops', done: true };
          }
          if (!s.seen.includes(a.k)) s.seen.push(a.k);
          return { toast: ['good', t.leg[a.k], 2600], coach: s.seen.length === 2 ? 'k:gap' : null };
        },
        hints: { legs: 'געו בשלבים בדרך.', gap: 'געו בסימן השאלה.' },
        hint(s) { return s.seen.length < 2 ? [this.hints.legs, 'k:station'] : [this.hints.gap, 'k:gap']; },
        demo: [{ k: 'launch' }, { k: 'station' }, { shot: '05a-console' }, { k: 'gap' }, { toast: /אין רישום/, what: 'a leg with no record' }] },
      where: 'בכל מעבר בדרך, צריך לדעת מה קרה.',
      trueTag: 'זה קורה באמת',
      trueStory: 'ב־NASA יש צוות שאחראי לשמור דגימות קרות מהשיגור ועד הנחיתה: בתיקי קירור, במקפיאים של התחנה ובחללית שחוזרת. הם עוקבים אחרי הקור בכל שלב בדרך.',
      source: 'מקור: NASA, צוות אחסון הקירור של תחנת החלל',
      promptBridge: 'מה דומה? געו בכל דבר מהאוטובוס.',
      bridgeQ: 'האוטובוס והחלל: אותה חידה',
      earthHead: 'באוטובוס', earthHeadIcon: 'arrow',
      spaceHead: 'בחלל',
      pairs: [
        { id: 'hold', earth: 'תא המטען באוטובוס', earthIcon: 'thermo', space: 'מקפיא בתחנה ותיק קירור', spaceIcon: 'thermo', why: 'המקום של האוכל שונה מהמקום של האנשים.' },
        { id: 'log', earth: 'מדידה רק בסוף הדרך', earthIcon: 'clock', space: 'מעקב בכל שלב', spaceIcon: 'satellite', why: 'צריך לדעת מה קרה לאורך הדרך.' }
      ],
      sparkTitle: 'ומה עם נועה?',
      spark: 'בחלל עוקבים אחרי הקור בכל שלב. מה תרצו לדעת על הדרך של הארוחות?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, דבר קר צריך מעקב לאורך כל הדרך, לא רק בסוף.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'המבוגרים צריכים לדעת מה עבר על הארוחות לאורך הדרך, כי בדיקה אחת בסוף לא מספרת הכול.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לנועה, לכיתה ולמדריכה שירה.' },
        { icon: 'search', label: 'מה מקשה?', text: 'הדרך מתארכת, ומבחוץ לא רואים מה בפנים.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'מידע על הזמן והמקום, למבוגר שמחליט.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה 23° בסוף לא מספיק?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

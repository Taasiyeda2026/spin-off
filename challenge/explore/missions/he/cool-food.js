// מרחב חקר: אוכל בדרכים. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/cool-food.html (״אוכל בדרכים״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · הנסיעה (בדיקה בסוף מול בדיקה כל שעה) · שני ארגזים (השוואה הוגנת) · מה חשוב? · שדר מהחלל (יומן הקור) · האתגר נחשף.
import { tripScene, tripUpdate, TRIP, boxScene, boxUpdate, BOXES, waitScene, waitUpdate, stowScene, stowUpdate, LEGS, LEG_Y } from '../../art/cool-food.js';
import { stationScene } from '../../space/art.js';

const S1 = {
  cabin: 'בתא הנוסעים: 22°. המזגן מקרר את האנשים.',
  hold: 'בתא המטען אין מזגן. בתוך הארגז: 4°. קר.',
  drive: 'נוסעים. המדריכה תבדוק את הארגז רק בסוף.',
  end: 'הגענו, וחונים בצל. בארגז 5°: קר מספיק. נראה בסדר?',
  how: 'ומה היה בדרך?',
  again: 'אותה נסיעה. בודקים כל שעה.',
  surprise: 'הפתעה! בפקק 12°. בסוף רק 5°.',
  miss: { first: 'קודם בדקו את שני המקומות באוטובוס.', end: 'שוב 5° בסוף. ומה היה בדרך?' }
};
const P2 = 'מוציאים צלחות מארגז א׳: פתחו אותו פעמיים. ארגז ב׳ נשאר סגור.';
const S2 = {
  open: 'נכנס אוויר חם.',
  where: 'לאן מחזירים את א׳?',
  shade: 'עכשיו רק הפתיחה שונה. מודדים!',
  reveal: 'ארגז א׳: 9°. ארגז ב׳: 5°, והוא נשאר סגור.',
  miss: { b: 'ארגז ב׳ נשאר סגור. משווים אליו.', sun: 'רגע! עכשיו שני דברים שונים: פתיחה ושמש. אם א׳ יתחמם, לא נדע למה.' }
};
const P3 = 'ביומן רק הנחיתה. מה היה לפני? געו בכל שלב.';
const S3 = {
  leg: {
    launch: 'שיגור: בתיק קירור. קר.',
    station: 'תחנה: במקפיא. קר.',
    gap: 'מעבר למקפיא של החללית. גם כאן קר.',
    capsule: 'בחללית: במקפיא. קר.',
    land: 'נחיתה: כבר רשום.'
  },
  all: 'יש רישום מכל שלב. הדגימה נשארה קרה כל הדרך.'
};
const LEG_NAME = { launch: 'השיגור', station: 'התחנה', gap: 'המעבר לחללית', capsule: 'החללית החוזרת', land: 'הנחיתה' };

export default {
  id: 'cool-food',
  layout: 'ref',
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
      lines: ['נועה בטיול עם הכיתה ושירה, המדריכה.', 'האוטובוס בפקק. הארוחות בתא המטען.'],
      mission: 'המשימה שלכם: לגלות מה עובר על האוכל בדרך.',
      cta: 'עולים לאוטובוס'
    } }] },

    // 2. ניסוי ראשון: הנסיעה
    { steps: [{ mechanic: 'sim', config: {
      play: 'food-trip',
      title: 'הנסיעה',
      goal: 'מספר אחד בסוף מספר הכול?',
      scene: tripScene, update: tripUpdate,
      predict: {
        q: 'פקק בשמש. מה יקרה בארגז?',
        options: [{ v: 'cold', label: 'יישאר קר' }, { v: 'warm', label: 'יתחמם', ok: true }],
        match: 'נכון: בפקק הארגז התחמם.',
        miss: 'דווקא התחמם, באמצע הדרך!'
      },
      init: { seg: 0, seen: [], log: false, opened: false, runs: 0 },
      hits: [
        { k: 'cabin', area: TRIP.cabin, label: 'תא הנוסעים', show: s => s.runs === 0 && s.seg === 0 },
        { k: 'hold', area: TRIP.hold, label: 'הארגז בתא המטען', show: s => s.runs === 0 && s.seg === 0 }
      ],
      controls: [
        { c: 'go', label: 'נוסעים', icon: 'arrow', primary: true, show: s => s.seen.length === 2 && s.runs === 0 && s.seg === 0 },
        { c: 'how', type: 'seg', label: 'איך נגלה?', icon: 'clock', options: [{ v: 'end', label: 'שוב רק בסוף' }, { v: 'hour', label: 'בודקים כל שעה' }], show: s => s.opened && !s.log }
      ],
      prompt: 'געו בתא הנוסעים ובארגז.',
      coach: 'k:cabin',
      say: S1,
      act(s, a, t) {
        if (a.k === '_seg') {
          s.seg += 1;
          if (s.seg < 3) return { after: [1300, { k: '_seg' }], lock: true, silent: true };
          if (s.runs === 1) { s.opened = true; return { toast: ['info', t.end, 3400], prompt: t.how }; }
          return { toast: ['hint', t.surprise, 4200], play: 'find', done: true };
        }
        if (a.k) {
          if (!s.seen.includes(a.k)) s.seen.push(a.k);
          return { toast: ['info', t[a.k], 3000] };
        }
        if (a.c === 'go') {
          if (s.seen.length < 2) return { toast: ['info', t.miss.first] };
          s.runs = 1; return { prompt: t.drive, after: [1300, { k: '_seg' }], lock: true };
        }
        if (a.c === 'how' && a.v === 'end') return { toast: ['info', t.miss.end, 3400] };
        if (a.c === 'how' && a.v === 'hour') { s.log = true; s.seg = 0; s.runs = 2; return { prompt: t.again, after: [1300, { k: '_seg' }], lock: true }; }
      },
      hints: {
        look: ['געו בתא הנוסעים ובארגז שבתא המטען.', 'איפה יושבים האנשים, ואיפה נמצא האוכל?'],
        go: ['לחצו ״נוסעים״.', 'בדקתם את שני המקומות. מה עכשיו?'],
        how: ['בחרו ״בודקים כל שעה״.', 'מתי היה הארגז הכי חם? האם בדיקה בסוף תראה את זה?']
      },
      hint(s) { const H = this.hints; const [x, think] = s.seen.length < 2 ? H.look : s.opened ? H.how : H.go; return [x, s.seen.length < 2 ? (s.seen.includes('cabin') ? 'k:hold' : 'k:cabin') : s.opened ? 'c:how' : 'c:go', think]; },
      conclusion: 'בדיקה אחת בסוף לא מספרת מה קרה בדרך.',
      rememberKey: 'trip',
      discovery: { id: 'trip', icon: 'clock', text: 'מה שקרה בדרך חשוב כמו הסוף.' },
      paths: [{ name: 'end reading hides the warm traffic jam', demo: [{ k: 'cabin' }, { k: 'hold' }, { c: 'go' }, { toast: /הגענו/ }, { c: 'how', v: 'end' }, { toast: /שוב 5°/ }, { c: 'how', v: 'hour' }, { toast: /הפתעה/ }] }],
      demo: [{ c: 'predict', v: 'warm' }, { k: 'cabin' }, { k: 'hold' }, { c: 'go' }, { wait: 300 }, { toast: /הגענו/, what: 'the end looks fine' }, { shot: '02a-end' }, { c: 'how', v: 'hour' }, { wait: 300 }, { toast: /הפתעה/, what: 'hourly checks show the warm jam' }]
    } }] },

    // 3. ניסוי שני: שני ארגזים זהים, השוואה הוגנת
    { steps: [{ mechanic: 'sim', config: {
      play: 'food-boxes',
      title: 'שני ארגזים בהפסקה',
      goal: 'מה מחמם את האוכל?',
      scene: boxScene, update: boxUpdate,
      init: { opens: 0, lidOpen: false, door: false, place: null, reveal: false, ta: 5 },
      hits: [
        { k: 'a', area: s => s.door ? [80, 190, 260, 230] : BOXES.a, label: 'ארגז א׳', show: s => !s.reveal },
        { k: 'b', area: BOXES.b, label: 'ארגז ב׳', show: s => !s.reveal }
      ],
      controls: [
        { c: 'place', type: 'seg', label: 'לאן מחזירים את א׳?', icon: 'sun', options: [{ v: 'sun', label: 'ליד הדלת, בשמש' }, { v: 'shade', label: 'ליד ב׳, בצל' }], show: s => s.opens >= 2 && !s.reveal },
        { c: 'check', label: 'מודדים בשני הארגזים', icon: 'thermo', primary: true, show: s => s.place === 'shade' && !s.reveal }
      ],
      readout: s => ({ icon: 'replay', label: 'ארגז א׳ נפתח', value: `${s.opens} פעמים`, tone: s.opens ? 'warn' : '' }),
      prompt: P2,
      say: S2,
      act(s, a, t) {
        if (a.k === 'a') {
          if (s.lidOpen || s.opens >= 2) return;
          s.lidOpen = true; s.opens += 1; s.ta += 2;
          return { toast: ['info', t.open, 1600], after: [900, { k: '_close' }], lock: true };
        }
        if (a.k === '_close') { s.lidOpen = false; return s.opens >= 2 ? { prompt: t.where, silent: true } : { silent: true }; }
        if (a.k === 'b') return { toast: ['info', t.miss.b] };
        if (a.c === 'place') {
          s.place = a.v; s.door = a.v === 'sun';
          return a.v === 'sun' ? { toast: ['hint', t.miss.sun, 4200] } : { toast: ['good', t.shade, 3200] };
        }
        if (a.c === 'check') { s.reveal = true; return { toast: ['hint', t.reveal, 4200], play: 'find', done: true }; }
      },
      hints: {
        open: ['געו בארגז א׳ כדי לפתוח אותו.', 'מאיזה ארגז מוציאים את הצלחות?'],
        place: ['החזירו את ארגז א׳ לצל, ליד ב׳.', 'אם ארגז א׳ יעמוד בשמש, כמה דברים יהיו שונים בין הארגזים?'],
        check: ['לחצו ״מודדים בשני הארגזים״.', 'מבחוץ הארגזים נראים אותו דבר. איך נדע מה בפנים?']
      },
      hint(s) { const H = this.hints; const [x, think] = s.opens < 2 ? H.open : s.place !== 'shade' ? H.place : H.check; return [x, s.opens < 2 ? 'k:a' : s.place !== 'shade' ? 'c:place' : 'c:check', think]; },
      conclusion: 'רק הפתיחה הייתה שונה, אז יודעים: כל פתיחה מכניסה אוויר חם. ומבחוץ לא רואים את זה.',
      rememberKey: 'boxes',
      discovery: { id: 'boxes', icon: 'search', text: 'משנים רק דבר אחד בכל פעם.' },
      paths: [
        { name: 'open the closed box', demo: [{ k: 'b' }, { toast: /נשאר סגור/ }] },
        { name: 'move it into the sun too', demo: [{ k: 'a', pause: 1300 }, { k: 'a', pause: 1300 }, { c: 'place', v: 'sun' }, { toast: /שני דברים שונים/ }] },
        { name: 'box B stays closed during measurement', demo: [{ k: 'a', pause: 1300 }, { k: 'a', pause: 1300 }, { c: 'place', v: 'shade' }, { c: 'check' }, { toast: /9°/ }, { see: '.bx-b[data-closed="true"]' }, { gone: '.bx-b[data-closed="false"]' }] }
      ],
      demo: [{ k: 'a', pause: 1300 }, { k: 'a', pause: 1300 }, { shot: '03a-door' }, { c: 'place', v: 'shade' }, { c: 'check' }, { toast: /9°/, what: 'the opened box is warmer inside' }]
    } }] },

    // 4. מה חשוב?
    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'הדרך מתארכת. מה עושים?',
      goal: 'מה שירה צריכה?',
      scene: waitScene, update: waitUpdate,
      prompt: 'נסו את שתיהן.',
      think: 'מה קורה לאוכל, ומה שירה יודעת, בכל אפשרות?',
      options: [
        { id: 'open', label: 'פותחים ובודקים עכשיו', result: 'יודעים. אבל נכנס אוויר חם.', effect: 'open', icon: 'thermo' },
        { id: 'wait', label: 'מחכים להפסקה', result: 'סגור. אבל לא יודעים מה בפנים.', effect: 'wait', icon: 'clock' }
      ],
      need: { q: 'מה יעזור לשירה?', think: 'בכל אפשרות משהו חסר. מה חסר בכל אחת?', hint: 'בחרו את מה שעוזר בשני המקרים.', options: [
        { label: 'לפתוח כל כמה דקות', why: 'כל פתיחה מחממת עוד.' },
        { label: 'לא לבדוק עד ההפסקה', why: 'אם האוכל התחמם, היא לא תדע.' },
        { label: 'לדעת מה עבר על האוכל, בלי לפתוח', ok: true, why: 'כך הארגז סגור, והיא יודעת.' }
      ] },
      conclusion: 'שירה צריכה לדעת מה עבר על האוכל, בלי לפתוח שוב ושוב.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'צריך לדעת מה קרה לאורך הזמן.' }
    } }] },

    // 5. שדר מהחלל
    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, דבר קר נוסע רחוק.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למקפיא של התחנה…',
      story: 'דגימות מדע מהתחנה צריכות להישאר קרות כל הדרך עד המדענים.',
      console: { kind: 'sim', play: 'food-stowage', title: 'יומן הקור של הדגימה',
        scene: stowScene, update: stowUpdate,
        init: { seen: ['land'] },
        hits: LEGS.map((l, i) => ({ k: l.k, area: [l.x - 70, LEG_Y[i] - 70, 140, 140], label: LEG_NAME[l.k] })),
        prompt: P3,
        say: S3,
        act(s, a, t) {
          if (!s.seen.includes(a.k)) s.seen.push(a.k);
          if (s.seen.length === LEGS.length) return { toast: ['good', t.all, 4200], play: 'find', done: true };
          return { toast: ['good', t.leg[a.k], 2800] };
        },
        hint(s) { const k = LEGS.map(l => l.k).find(x => !s.seen.includes(x)); return [`געו ב${LEG_NAME[k]}.`, `k:${k}`, 'באילו שלבים בדרך עוד אין רישום ביומן?']; },
        demo: [{ k: 'launch' }, { k: 'station' }, { shot: '05a-console' }, { k: 'gap' }, { k: 'capsule' }, { toast: /מכל שלב/, what: 'a record from every leg' }] },
      where: 'רושמים בכל שלב.',
      trueTag: 'זה קורה באמת',
      trueStory: 'ב־NASA צוות שלם שומר על דגימות קרות, מהשיגור ועד המדענים: בתיקי קירור, במקפיאים של התחנה ובחללית שחוזרת. הם בודקים את הקור לאורך כל הדרך.',
      source: 'מקור: NASA, אחסון בקירור בתחנה',
      promptBridge: 'מה באוטובוס דומה לדגימה? חברו.',
      bridgeQ: 'האוטובוס והחלל: אותה חידה',
      earthHead: 'באוטובוס', earthHeadIcon: 'arrow',
      spaceHead: 'בחלל',
      pairs: [
        { id: 'box', earth: 'ארגז סגור', earthIcon: 'thermo', space: 'מקפיא סגור', spaceIcon: 'thermo', why: 'מבחוץ לא רואים, ופתיחה מחממת.' },
        { id: 'open', earth: 'פותחים בהפסקה', earthIcon: 'replay', space: 'מעבר למקפיא של החללית', spaceIcon: 'replay', why: 'ברגע המעבר נכנס חום.' }
      ],
      decoys: [{ space: 'האוכל של האסטרונאוטים', spaceIcon: 'person', why: 'רוב האוכל בתחנה לא צריך קירור.' }],
      sparkTitle: 'ומה עם נועה?',
      spark: 'גם הארוחות של נועה נוסעות רחוק. מה תרצו לדעת?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל עוקבים אחרי הקור כל הדרך.' }
    } }] },

    // 6. האתגר נחשף
    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'המבוגרים צריכים לדעת מה עבר על הארוחות בדרך. בדיקה בסוף לא מספיקה.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לנועה, לכיתה ולשירה.' },
        { icon: 'search', label: 'מה מקשה?', text: 'מבחוץ לא רואים מה בפנים.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'לדעת מה עבר על האוכל, בלי לפתוח.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'בסוף 5°, ובפקק 12°. מה תרצו לברר?',
      ask: ['כמה זמן אוכל בטוח בחום?', 'איזה אוכל צריך קירור?', 'מה עושים אם האוכל התחמם?'],
      hint: 'הסבירו לחבר: למה 5° בסוף לא מספיק?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

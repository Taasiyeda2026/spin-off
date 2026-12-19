// מרחב חקר: שיחות בנסיעה. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/message-calls.html (״שיחות בנסיעה״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · שיחה מהאוטובוס (הקליטה משתנה בדרך) · מה אמא צריכה לדעת (עדכון שאפשר לפעול לפיו) · מה חשוב? · שדר מהחלל (אפולו 8 מאחורי הירח) · האתגר נחשף.
import { rideScene, rideUpdate, ROAD, noteScene, noteUpdate, choiceScene, choiceUpdate, moonScene, moonUpdate, craftAt } from '../../art/message-calls.js';
import { craftScene } from '../../space/art.js';

const SIG = ['אין', 'חלשה', 'בינונית', 'מלאה'];
const fill = (text, o) => text.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const S1 = {
  words: ['אמא?', 'אנחנו בדרך', 'מתעכבים', 'מגיעים ב…'],
  drop1: 'השיחה התחילה ב{a}, עם קליטה {q}, ונקטעה ב{b}.',
  drop2: 'שוב נקטעה! ב{a} הייתה קליטה {q}, וב{b} אין.',
  weak: 'ב{a} הקליטה חלשה. המילים לא עוברות.',
  none: 'כאן אין קליטה בכלל.',
  drive: 'נסעו הלאה, ונסו ממקום אחר.',
  // off the shortest path (a repeat, the end of the road)
  miss: { same: 'שוב נקטעה ב{b}. נסעו הלאה.', arrived: 'הגענו לסוף הדרך.', loop: 'חוזרים להתחלה.' }
};
const PARTS = { ok: 'הכול בסדר', late: 'מתעכבים', jam: 'היה פקק ענק בכביש', time: 'מגיעים ב־17:30', place: 'לתחנה ליד בית הספר' };
const MAX = 7;   // in this game, only the first 7 words get through before the line drops
const count = list => list.join(' ').split(' ').filter(Boolean).length;
const PROMPT2 = `עוברות רק ${MAX} מילים. מה אמא צריכה לדעת?`;
const S2 = {
  think: {
    ok: 'יופי. אבל מתי לצאת?',
    jam: 'אוי, פקק. אז מתי תגיעו?',
    late: 'כמה מתעכבים? מתי לצאת?',
    time: '17:30. אבל לאן? לתחנה או לבית הספר?',
    place: 'לתחנה. אבל מתי?',
    ready: 'יוצאת ב־17:15 לתחנה!'
  },
  cut: 'ארוך מדי. הסוף נקטע ולא הגיע.',
  ready: 'אמא קיבלה {n} מילים, ויודעת מתי ולאן.'
};
const PROMPT3 = 'המשיכו במסלול, ושימו לב לקשר.';
const S3 = {
  side: 'עדיין יש קשר.',
  behind: 'הקשר נעלם! הירח עומד בין החללית לכדור הארץ.',
  plan: 'איפה הקשר יחזור? געו במסלול.',
  planned: 'עכשיו המשיכו ובדקו.',
  backHere: 'הקשר חזר איפה שסימנתם! כך הצוות חישב מראש.',
  // the other mark, or a tap on "go" before marking
  miss: { wait: 'קודם סמנו איפה הקשר יחזור.', backEarly: 'הנקודה שסימנתם מוקדמת מדי. הירח עדיין הסתיר את כדור הארץ; נסו נקודה אחרת.' }
};

export default {
  id: 'message-calls',
  layout: 'ref',
  domain: 'message',
  domainName: 'תקשורת מרחוק',
  title: 'שיחות בנסיעה',
  article: 'message-calls.html',
  domainHub: 'challenge-message.html',
  sourceUrl: 'https://www.nasa.gov/history/50-years-ago-apollo-8-in-lunar-orbit/',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/message-calls/scene.webp', imageSmall: 'assets/message-calls/scene-640.webp',
      from: 'שדר מהאוטובוס',
      quote: '״אמא? שומעת? …״',
      lines: ['יואב רוצה לספר שהם יגיעו מאוחר.', 'השיחה נקטעת שוב ושוב בדרך.'],
      mission: 'המשימה שלכם: לגלות למה קשה להעביר עדכון מאוטובוס בתנועה.',
      cta: 'עולים לאוטובוס'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'calls-ride',
      title: 'שיחה מהאוטובוס',
      goal: 'מתי אפשר לנהל שיחה שלמה?',
      scene: rideScene, update: rideUpdate,
      init: { pos: 0, mapped: [], words: {}, calling: false, dropped: false, drops: 0, dropAt: [], from: 0, said: 0 },
      predict: {
        q: 'יואב מתקשר מהיער, והאוטובוס נוסע. מה יקרה לשיחה?',
        options: [{ v: 'all', label: 'תימשך עד הבית' }, { v: 'cut', label: 'תיקטע בדרך', ok: true }]
      },
      controls: [
        { c: 'call', label: 'מתקשרים לאמא', icon: 'bolt', primary: true },
        { c: 'drive', label: 'נוסעים הלאה', icon: 'arrow' }
      ],
      readout: s => ({ icon: 'gauge', label: `קליטה ב${ROAD[s.pos].name}`, value: SIG[ROAD[s.pos].sig] }),
      prompt: 'עזרו ליואב לספר לאמא שהם מתעכבים.',
      coach: 'c:call',
      say: S1,
      act(s, a, t) {
        const here = () => { if (!s.mapped.includes(s.pos)) s.mapped.push(s.pos); };
        if (a.c === 'drive') {
          Object.assign(s, { calling: false, dropped: false });
          if (s.pos >= ROAD.length - 1) { Object.assign(s, { pos: 0, words: {} }); return { toast: ['info', t.miss.loop] }; }
          s.pos++; here();
          return {};
        }
        if (a.c === 'call') {
          here();
          const sig = ROAD[s.pos].sig;
          if (!sig) return { toast: ['info', t.none], prompt: t.drive, coach: 'c:drive' };
          if (sig < 2) { Object.assign(s, { calling: true, dropped: true, words: { [s.pos]: '...' } }); return { toast: ['info', fill(t.weak, { a: ROAD[s.pos].name })], prompt: t.drive, coach: 'c:drive', play: 'oops' }; }
          Object.assign(s, { calling: true, dropped: false, words: {}, said: 0, from: s.pos });
          return { silent: true, lock: true, after: [200, { c: '_say' }] };
        }
        if (a.c === '_say') {
          here();
          if (ROAD[s.pos].sig >= 2) {
            s.words[s.pos] = t.words[Math.min(s.said++, t.words.length - 1)];
            if (s.pos < ROAD.length - 1) { s.pos++; return { silent: true, lock: true, after: [1300, { c: '_say' }] }; }
            s.calling = false;
            return { toast: ['info', t.miss.arrived], prompt: t.drive };
          }
          s.words[s.pos] = '...'; s.dropped = true;
          const o = { a: ROAD[s.from].name, b: ROAD[s.pos].name, q: SIG[ROAD[s.from].sig] };
          if (s.dropAt.includes(s.pos)) return { toast: ['info', fill(t.miss.same, o), 3600], play: 'oops' };
          s.dropAt.push(s.pos); s.drops++;
          const done = s.drops >= 2;
          return { toast: ['hint', fill(done ? t.drop2 : t.drop1, o), done ? 4400 : 3600], play: 'find', prompt: done ? null : t.drive, done };
        }
      },
      hints: { call: 'כאן יש קליטה. נסו להתקשר מכאן.', drive: 'נסעו הלאה, ובדקו את הקליטה בקטע הבא.' },
      hint(s) {
        return ROAD[s.pos].sig >= 2 && !s.dropped
          ? [this.hints.call, 'c:call', 'כמה פסי קליטה יש כאן? זה מספיק כדי להתחיל שיחה?']
          : [this.hints.drive, 'c:drive', 'אפשר לדבר מכאן? מה יקרה אם תיסעו הלאה?'];
      },
      conclusion: 'כשלא מכירים את הדרך, לא יודעים איפה השיחה תיקטע.',
      rememberKey: 'signal',
      discovery: { id: 'signal', icon: 'gauge', text: 'בנסיעה הקליטה באה והולכת, ושיחה צריכה קליטה ברצף.' },
      demo: [{ c: 'predict', v: 'cut' }, { c: 'call' }, { wait: 300 }, { toast: /ונקטעה ב/, what: 'the call drops between the hills' }, { shot: '02a-drop' },
        { c: 'drive' }, { c: 'drive' }, { c: 'call' }, { wait: 300 }, { toast: /שוב נקטעה/, what: 'good signal now, gone a moment later' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'calls-note',
      title: 'מה אמא צריכה לדעת?',
      goal: 'איזה עדכון קצר באמת עוזר?',
      scene: noteScene, update: noteUpdate,
      init: { parts: [], got: 0, think: '', ready: false },
      controls: Object.entries(PARTS).map(([c, label]) => ({ c, label, icon: { ok: 'check', late: 'clock', jam: 'bolt', time: 'clock', place: 'arrow' }[c], text: s => s.parts.includes(label) ? `להוריד: ${label}` : label })),
      readout: s => { const n = count(s.parts); return { icon: 'article', label: 'מילים בהודעה', value: `${n} מתוך ${MAX}`, tone: n > MAX ? 'bad' : '' }; },
      prompt: PROMPT2,
      say: S2,
      act(s, a, t) {
        const label = PARTS[a.c];
        if (!label) return {};
        const was = s.got < s.parts.length;
        s.parts = s.parts.includes(label) ? s.parts.filter(x => x !== label) : [...s.parts, label];
        // what reaches Mom: whole parts, while they fit in MAX words
        s.got = 0;
        while (s.got < s.parts.length && count(s.parts.slice(0, s.got + 1)) <= MAX) s.got++;
        const got = s.parts.slice(0, s.got), has = k => got.includes(PARTS[k]);
        const cut = s.got < s.parts.length;
        if (has('time') && has('place')) {
          s.think = t.think.ready; s.ready = true;
          return { toast: ['hint', fill(t.ready, { n: count(got) }), 4400], play: 'find', done: true };
        }
        s.think = !got.length ? '' : has('time') ? t.think.time : has('place') ? t.think.place : has('late') ? t.think.late : has('jam') ? t.think.jam : t.think.ok;
        return cut && !was ? { toast: ['info', t.cut, 3600], play: 'oops' } : {};
      },
      hints: { time: 'הוסיפו מתי מגיעים.', place: 'הוסיפו לאן להגיע.', trim: 'הורידו חלק שלא עוזר לאמא, כדי שהחשוב ייכנס.' },
      hint(s) {
        const got = s.parts.slice(0, s.got);
        if (s.got < s.parts.length) return [this.hints.trim, `c:${s.parts.includes(PARTS.jam) ? 'jam' : s.parts.includes(PARTS.ok) ? 'ok' : 'late'}`, 'מה בהודעה לא עוזר לאמא לצאת בזמן?'];
        return got.includes(PARTS.time) ? [this.hints.place, 'c:place', 'אמא יודעת מתי. מה עוד חסר לה כדי לצאת?'] : [this.hints.time, 'c:time', 'אמא צריכה לצאת מהבית בזמן. מה היא חייבת לדעת?'];
      },
      conclusion: 'עדכון טוב הוא קצר, ויש בו מתי ואיפה.',
      rememberKey: 'note',
      discovery: { id: 'note', icon: 'article', text: 'עדכון עוזר רק כשאפשר לפעול לפיו: מתי ואיפה.' },
      demo: [{ c: 'late' }, { shot: '03a-late' }, { c: 'time' }, { c: 'place' }, { toast: /מתי ולאן/, what: 'a short, useful update' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'שיחה או הודעה?',
      goal: 'מה עדיף כשהקליטה באה והולכת?',
      scene: choiceScene, update: choiceUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      think: 'מה יכול להשתבש בשיחה? ומה בהודעה?',
      options: [
        { id: 'call', label: 'מתקשרים', result: 'שומעים שאמא הבינה, אבל השיחה עלולה להיקטע.', effect: 'call', icon: 'bolt' },
        { id: 'text', label: 'שולחים הודעה', result: 'ההודעה נשלחת כשיש קליטה. אבל נקראה?', effect: 'text', icon: 'article' }
      ],
      need: {
        q: 'מה יואב באמת צריך?',
        options: [
          { label: 'רק לשלוח מהר', why: 'ההודעה תגיע, אבל יואב לא יידע אם אמא קראה והבינה.' },
          { label: 'שהעדכון יגיע, ולדעת שאמא הבינה', ok: true, why: 'שיחה עלולה להיקטע, והודעה לא מספרת אם הובנה.' },
          { label: 'רק לשמוע את הקול של אמא', why: 'נעים, אבל השיחה נקטעת לפני שהעדכון נאמר.' }
        ],
        think: 'הסתכלו על שתי התוצאות. מה חסר בכל אחת?'
      },
      conclusion: 'יואב צריך גם וגם.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'לשלוח לא מספיק. צריך לדעת שהצד השני הבין.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, יש מקומות בלי קשר.',
      scene: uid => craftScene(uid, 'message-calls/apollo-8', { label: 'החללית אפולו 8 בדרך לירח', w: 320, y: 160, rot: -8, horizon: false, q: [[-120, -60], [130, -50]] }),
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לחללית ליד הירח…',
      story: 'ב־1968 אפולו 8 הקיפה את הירח, ראשונה עם אנשים.',
      console: { kind: 'sim', play: 'calls-moon', title: 'אפולו 8 סביב הירח',
        scene: moonScene, update: moonUpdate,
        init: { step: 0, seen: [0], plan: null },
        hits: [3, 0].map(p => { const [x, y] = craftAt(p); return { k: `m${p}`, area: [x - 42, y - 36, 84, 72], label: p ? 'כאן, בצד השני של הירח' : 'כאן, רק מול כדור הארץ', show: s => s.step % 4 === 2 && s.plan === null }; }),
        controls: [{ c: 'go', label: 'ממשיכים במסלול', icon: 'satellite', primary: true }],
        readout: s => ({ icon: 'satellite', label: 'קשר עם כדור הארץ', value: s.step % 4 === 2 ? 'אין' : 'יש', tone: s.step % 4 === 2 ? 'bad' : 'good' }),
        prompt: PROMPT3, coach: 'c:go',
        say: S3,
        act(s, a, t) {
          const pos = s.step % 4;
          if (a.k) { s.plan = +a.k.slice(1); return { toast: ['info', t.planned], prompt: t.planned }; }
          if (a.c !== 'go') return {};
          if (pos === 2 && s.plan === null) return { toast: ['info', t.miss.wait] };
          s.step++;
          const now = s.step % 4;
          if (!s.seen.includes(now)) s.seen.push(now);
          if (now === 1) return { toast: ['info', t.side] };
          if (now === 2) return { toast: ['hint', t.behind, 3600], prompt: t.plan, play: 'oops' };
          if (now === 3) {
            if (s.plan === 3) return { toast: ['hint', t.backHere, 4800], done: true, play: 'find' };
            s.step = 2; s.plan = null;
            return { toast: ['info', t.miss.backEarly, 4200], prompt: t.plan, play: 'oops' };
          }
          return {};
        },
        hints: { go: 'המשיכו במסלול.', plan: 'געו בנקודה במסלול שבה לדעתכם הקשר יחזור.', check: 'המשיכו במסלול ובדקו.' },
        hint(s) {
          if (s.step % 4 !== 2) return [this.hints.go, 'c:go', 'מה עומד בין החללית לכדור הארץ כשהיא מאחורי הירח?'];
          if (s.plan === null) return [this.hints.plan, null, 'מאיזו נקודה במסלול רואים שוב את כדור הארץ, בלי שהירח מסתיר?'];
          return [this.hints.check, 'c:go', 'מה יקרה לקשר כשהחללית תצא מהצל של הירח?'];
        },
        paths: [
          { name: 'fly on without a plan', demo: [{ c: 'go' }, { wait: 300 }, { c: 'go' }, { wait: 300 }, { c: 'go' }, { toast: /קודם סמנו/ }] },
          { name: 'wrong return point, then correct', demo: [{ c: 'go' }, { c: 'go' }, { k: 'm0' }, { c: 'go' }, { toast: /מוקדמת מדי/ }, { k: 'm3' }, { c: 'go' }, { toast: /חישב מראש/ }] }
        ],
        demo: [{ c: 'go' }, { toast: /עדיין יש קשר/, what: 'over the Moon, still in touch' }, { c: 'go' }, { toast: /הירח עומד/, what: 'the Moon blocks the signal' }, { shot: '05a-behind' }, { k: 'm3' }, { c: 'go' }, { toast: /חישב מראש/, what: 'contact came back where it was planned' }] },
      where: 'מאחורי הירח אין קשר, אבל יודעים מראש מתי.',
      trueTag: 'זה קורה באמת',
      trueStory: 'בכל הקפה, אפולו 8 הייתה כ־45 דקות בלי קשר, כי הירח הסתיר אותה. הצוות חישב מראש מתי הקשר ייעלם ומתי יחזור.',
      source: 'מקור: NASA, 50 שנה לאפולו 8 במסלול סביב הירח',
      promptBridge: 'בחרו דבר מהאוטובוס, ומצאו את התאום שלו.',
      bridgeQ: 'האוטובוס והחללית: אותה חידה',
      earthHead: 'באוטובוס', earthHeadIcon: 'search',
      spaceHead: 'באפולו 8',
      pairs: [
        { id: 'block', earth: 'גבעה ומנהרה', earthIcon: 'arrow', space: 'הירח שמסתיר', spaceIcon: 'satellite', why: 'משהו בדרך חוסם את האות.' },
        { id: 'map', earth: 'לדעת איפה בדרך אין קליטה', earthIcon: 'gauge', space: 'לחשב מתי הקשר ייעלם', spaceIcon: 'clock', why: 'מי שיודע מראש, יכול להתכונן.' },
        { id: 'plan', earth: 'עדכון קצר עם שעה ומקום', earthIcon: 'clock', space: 'מה אומרים לפני שנעלמים', spaceIcon: 'article', why: 'כשהקשר קצר, בוחרים מה חשוב.' }
      ],
      decoys: [{ space: 'החללית רחוקה מאוד מכדור הארץ', spaceIcon: 'satellite', why: 'המרחק לא ניתק את הקשר. הירח חסם.' }],
      sparkTitle: 'ומה עם יואב?',
      spark: 'מה עוד יואב צריך לדעת על הדרך?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל הקשר נעלם, ומתכננים מראש מה להעביר.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'קשה להעביר עדכון שימושי מאוטובוס בתנועה, כשהקליטה באה והולכת.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'ליואב, ולאמא שמחכה לו.' },
        { icon: 'search', label: 'מה מקשה?', text: 'קליטה שבאה והולכת, וזמן קצר לדבר.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'מתי ואיפה, וגם לדעת שהובן.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'איזו שאלה הייתם רוצים לבדוק?',
      ask: ['אפשר לדעת מראש איפה אין קליטה?', 'כמה מילים מספיקות לעדכון טוב?', 'איך יואב יכול לדעת שאמא הבינה?'],
      hint: 'הסבירו לחבר: למה ״מתעכבים״ לבד לא עזר לאמא?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

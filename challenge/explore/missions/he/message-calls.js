// מרחב חקר: שיחות בנסיעה. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/message-calls.html (״שיחות בנסיעה״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · שיחה מהאוטובוס (הקליטה משתנה בדרך) · מה אמא צריכה לדעת (עדכון שאפשר לפעול לפיו) · מה חשוב? · שדר מהחלל (אפולו 8 מאחורי הירח) · האתגר נחשף.
import { rideScene, rideUpdate, ROAD, noteScene, noteUpdate, choiceScene, choiceUpdate, moonScene, moonUpdate } from '../../art/message-calls.js';
import { stationScene } from '../../space/art.js';

const S1 = {
  words: ['אמא?', 'אנחנו בדרך', 'מתעכבים', 'מגיעים ב…'],
  drop1: 'השיחה נותקה באמצע! ובהתחלה הייתה קליטה מלאה.',
  drop2: 'הפתעה! שוב נותקה. קליטה טובה עכשיו לא אומרת קליטה טובה בעוד דקה.',
  none: 'כאן אין קליטה בכלל. נסעו הלאה.',
  drive: 'נסעו הלאה ונסו להתקשר ממקום אחר.',
  miss: { end: 'הגענו לסוף הדרך.' }
};
const PARTS = { ok: 'הכול בסדר', late: 'מתעכבים', time: 'מגיעים ב־17:30', place: 'לתחנה ליד בית הספר' };
const S2 = {
  prompt: 'כתבו לאמא עדכון קצר. מה היא צריכה לדעת?',
  think: {
    ok: 'יופי. אבל מתי לצאת?',
    late: 'כמה מתעכבים? מתי לצאת?',
    time: '17:30. אבל לאן? לתחנה או לבית הספר?',
    ready: 'יוצאת ב־17:15 לתחנה!'
  },
  ready: 'הפתעה! כמה מילים הספיקו. ״מתעכבים״ לבד לא עזר לה בכלל.',
  miss: { twice: 'את זה כבר כתבתם.' }
};
const S3 = {
  prompt: 'אפולו 8 מקיפה את הירח. הזיזו אותה במסלול.',
  front: 'מול כדור הארץ: יש קשר.',
  side: 'בצד: עדיין יש קשר.',
  behind: 'מאחורי הירח: הקשר נעלם! הירח חוסם את האות.',
  back: 'הפתעה! הקשר חזר בדיוק ברגע שחישבו מראש. הצוות ידע מתי ייעלם.',
  miss: { first: 'קודם הזיזו את החללית סביב הירח.' }
};

export default {
  id: 'message-calls',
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
      init: { pos: 0, mapped: [], words: {}, calling: false, dropped: false, drops: 0 },
      controls: [
        { c: 'call', label: 'מתקשרים לאמא', icon: 'bolt', primary: true },
        { c: 'drive', label: 'נוסעים הלאה', icon: 'arrow' }
      ],
      readout: s => ({ icon: 'gauge', label: 'קליטה עכשיו', value: ['אין', 'חלשה', 'בינונית', 'מלאה'][ROAD[s.pos].sig] }),
      prompt: 'יש קליטה מלאה. התקשרו לאמא!',
      coach: 'c:call',
      say: S1,
      act(s, a, t) {
        if (a.c === 'drive') {
          if (s.pos >= ROAD.length - 1) return { toast: ['info', t.miss.end] };
          s.pos++; s.calling = false; if (!s.mapped.includes(s.pos)) s.mapped.push(s.pos);
          return { coach: 'c:call' };
        }
        if (a.c === 'call') {
          if (!s.mapped.includes(s.pos)) s.mapped.push(s.pos);
          if (!ROAD[s.pos].sig) return { toast: ['info', t.none], coach: 'c:drive' };
          Object.assign(s, { calling: true, dropped: false, words: {}, said: 0 });
          return { silent: true, lock: true, after: [200, { c: '_say' }] };
        }
        if (a.c === '_say') {
          if (!s.mapped.includes(s.pos)) s.mapped.push(s.pos);
          if (ROAD[s.pos].sig >= 2 && s.said < t.words.length) {
            s.words[s.pos] = t.words[s.said++];
            if (s.pos < ROAD.length - 1) { s.pos++; return { silent: true, lock: true, after: [1300, { c: '_say' }] }; }
          }
          s.words[s.pos] = '...'; s.dropped = true; s.drops++;
          const done = s.drops >= 2;
          return { toast: ['hint', done ? t.drop2 : t.drop1, done ? 4400 : 3200], play: 'find', prompt: done ? null : t.drive, coach: done ? null : 'c:drive', done };
        }
      },
      hints: { call: 'לחצו ״מתקשרים לאמא״.', drive: 'לחצו ״נוסעים הלאה״ עד שיש קליטה, ואז התקשרו.' },
      hint(s) { return ROAD[s.pos].sig >= 2 ? [this.hints.call, 'c:call'] : [this.hints.drive, 'c:drive']; },
      conclusion: 'הקליטה משתנה כל כמה דקות. אי אפשר לדעת מראש מתי תהיה שיחה שלמה.',
      rememberKey: 'signal',
      discovery: { id: 'signal', icon: 'gauge', text: 'בנסיעה הקליטה באה והולכת, ושיחה צריכה קליטה ברצף.' },
      demo: [{ c: 'call' }, { wait: 300 }, { toast: /נותקה באמצע/, what: 'the call drops between the hills' }, { shot: '02a-drop' }, { c: 'call' }, { toast: /אין קליטה/, what: 'no signal here' }, { c: 'drive' }, { c: 'drive' }, { c: 'call' }, { wait: 300 }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'calls-note',
      title: 'מה אמא צריכה לדעת?',
      goal: 'איזה עדכון קצר באמת עוזר?',
      scene: noteScene, update: noteUpdate,
      init: { parts: [], think: '', ready: false },
      controls: Object.entries(PARTS).map(([c, label]) => ({ c, label, icon: { ok: 'check', late: 'clock', time: 'clock', place: 'arrow' }[c], off: s => s.parts.includes(label) })),
      readout: s => ({ icon: 'article', label: 'מילים בהודעה', value: `${s.parts.join(' ').split(' ').filter(Boolean).length}` }),
      prompt: S2.prompt,
      coach: 'c:late',
      say: S2,
      act(s, a, t) {
        const label = PARTS[a.c];
        if (!label) return {};
        if (s.parts.includes(label)) return { toast: ['info', t.miss.twice] };
        s.parts.push(label);
        const has = k => s.parts.includes(PARTS[k]);
        if (has('time') && has('place')) { s.think = t.think.ready; s.ready = true; return { toast: ['hint', t.ready, 4400], play: 'find', done: true }; }
        s.think = has('time') ? t.think.time : has('late') ? t.think.late : t.think.ok;
        return { coach: has('time') ? 'c:place' : 'c:time' };
      },
      hints: { time: 'מה אמא צריכה כדי לדעת מתי לצאת?', place: 'ולאן היא צריכה להגיע?' },
      hint(s) { return s.parts.includes(PARTS.time) ? [this.hints.place, 'c:place'] : [this.hints.time, 'c:time']; },
      conclusion: 'עדכון טוב הוא קצר, ויש בו מה שצריך כדי לפעול: מתי ואיפה.',
      rememberKey: 'note',
      discovery: { id: 'note', icon: 'article', text: 'עדכון עוזר רק כשאפשר לפעול לפיו: מתי ואיפה.' },
      demo: [{ c: 'late' }, { shot: '03a-late' }, { c: 'time' }, { c: 'place' }, { toast: /כמה מילים/, what: 'a short, useful update' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'שיחה או הודעה?',
      goal: 'מה עדיף כשהקליטה באה והולכת?',
      scene: choiceScene, update: choiceUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'call', label: 'מתקשרים', result: 'שומעים שאמא הבינה. אבל השיחה עלולה להיקטע באמצע.', effect: 'call', icon: 'bolt' },
        { id: 'text', label: 'שולחים הודעה', result: 'ההודעה מחכה ונשלחת כשיש קליטה. אבל לא יודעים אם נקראה.', effect: 'text', icon: 'article' }
      ],
      conclusion: 'יואב צריך שהעדכון יגיע, וגם לדעת שאמא הבינה.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'לשלוח זה לא מספיק. חשוב גם לדעת שהצד השני הבין.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל, יש מקומות בלי קשר.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים לחללית ליד הירח…',
      story: 'ב־1968 שלושה אסטרונאוטים באפולו 8 הקיפו את הירח, ראשונים בעולם.',
      console: { kind: 'sim', play: 'calls-moon', title: 'אפולו 8 סביב הירח',
        scene: moonScene, update: moonUpdate,
        init: { pos: 0, seen: [0] },
        controls: [{ c: 'pos', type: 'seg', label: 'איפה החללית?', icon: 'satellite', options: [{ v: 0, label: 'מול כדור הארץ' }, { v: 1, label: 'בצד' }, { v: 2, label: 'מאחורי הירח' }] }],
        prompt: S3.prompt, coach: 'c:pos',
        say: S3,
        act(s, a, t) {
          if (a.c !== 'pos') return {};
          s.pos = a.v; if (!s.seen.includes(a.v)) s.seen.push(a.v);
          if (a.v === 2) return { toast: ['info', t.behind, 3200], coach: 'c:pos' };
          if (a.v === 0 && s.seen.includes(2)) return { toast: ['hint', t.back, 4600], done: true, play: 'find' };
          return { toast: ['info', a.v ? t.side : t.front] };
        },
        hints: { behind: 'בחרו ״מאחורי הירח״.', front: 'עכשיו החזירו את החללית מול כדור הארץ.' },
        hint(s) { return s.seen.includes(2) ? [this.hints.front, 'c:pos'] : [this.hints.behind, 'c:pos']; },
        demo: [{ c: 'pos', v: 1 }, { c: 'pos', v: 2 }, { toast: /חוסם/, what: 'the Moon blocks the signal' }, { c: 'pos', v: 0 }, { toast: /חישבו מראש/, what: 'contact came back on time' }] },
      where: 'מאחורי הירח אין קשר. אבל ידעו מראש מתי זה יקרה.',
      trueTag: 'זה קורה באמת',
      trueStory: 'בכל הקפה של הירח, אפולו 8 הייתה כ־45 דקות בלי קשר עם כדור הארץ, כי הירח הסתיר אותה. הצוות בכדור הארץ חישב מראש מתי הקשר ייעלם ומתי יחזור, ותכנן מה לומר לפני כן.',
      source: 'מקור: NASA, 50 שנה לאפולו 8 במסלול סביב הירח',
      promptBridge: 'מה דומה? געו בכל דבר מהאוטובוס.',
      bridgeQ: 'האוטובוס והחללית: אותה חידה',
      earthHead: 'באוטובוס', earthHeadIcon: 'search',
      spaceHead: 'באפולו 8',
      pairs: [
        { id: 'block', earth: 'גבעה ומנהרה', earthIcon: 'arrow', space: 'הירח שמסתיר', spaceIcon: 'satellite', why: 'משהו בדרך חוסם את האות.' },
        { id: 'plan', earth: 'עדכון קצר עם שעה ומקום', earthIcon: 'clock', space: 'מה אומרים לפני שנעלמים', spaceIcon: 'clock', why: 'כשהקשר קצר, מתכננים מה חשוב להגיד.' }
      ],
      sparkTitle: 'ומה עם יואב?',
      spark: 'מה עוד יואב צריך לדעת על הדרך, לפני שהוא מנסה שוב?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל הקשר נעלם, ומתכננים מראש מה להעביר.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'קשה להעביר עדכון שימושי מאוטובוס בתנועה, כשהקליטה באה והולכת.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'ליואב, ולאמא שמחכה בתחנה.' },
        { icon: 'search', label: 'מה מקשה?', text: 'קליטה משתנה, רעש וזמן קצר.' },
        { icon: 'scale', label: 'מה הם צריכים?', text: 'מתי ואיפה, וגם לדעת שהובן.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה ״מתעכבים״ לבד לא עזר לאמא?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

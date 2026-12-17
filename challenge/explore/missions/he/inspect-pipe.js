// מרחב חקר: צילום בתוך צינור. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/inspect-pipe.html (״צילום בתוך צינור״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · מה רואים מהפתח (אור ופנייה) · מצלמה בתוך הצינור (גודל ומרחק) · מה חשוב? · שדר מהחלל (צל שחור) · האתגר נחשף.
import { cutScene, cutUpdate, PIPE, camScene, camUpdate, fixScene, fixUpdate, darkScene, darkUpdate } from '../../art/inspect-pipe.js';
import { stationScene } from '../../space/art.js';

const S1 = {
  leaves: '״הנה מה שסותם!״ אבל אלה רק העלים שרואים מבחוץ.',
  weak: 'הפנס מאיר רק את ההתחלה.',
  strong: 'הפנס החזק מאיר עד הפנייה. ואחריה?',
  bend: 'הפתעה! מעבר לפנייה חושך. אור הולך בקו ישר ולא מסתובב.',
  miss: { dark: 'חשוך מדי. הדליקו פנס.', weak: 'הפנס החלש לא מגיע עד הפנייה.' }
};
const S2 = {
  prompt: 'מצלמה קטנה נכנסה לצינור. מה היא רואה?',
  look: 'יש משהו בצינור. כמה הוא גדול?',
  closer: 'המצלמה התקדמה.',
  surprise: 'הפתעה! זה אותו דבר. מקרוב הוא נראה ענק. מתמונה לבד לא יודעים גודל ומרחק.',
  count: 'בין החיבורים בצינור יש תמיד אותו מרחק. סופרים אותם, ויודעים כמה רחוק.'
};
const S3 = {
  prompt: 'המצלמה בודקת לוח בצד של התחנה. געו בלוח.',
  black: 'כהה מאוד! בחלל אין אוויר שמפזר אור לתוך הצל.',
  lamp: 'עם פנס רואים רק מה שהאור מגיע אליו. יש כאן סדק קטן!',
  miss: { first: 'קודם הסתכלו על הלוח.' }
};

export default {
  id: 'inspect-pipe',
  domain: 'inspect',
  domainName: 'בדיקת מקומות',
  title: 'צילום בתוך צינור',
  article: 'inspect-pipe.html',
  domainHub: 'challenge-inspect.html',
  sourceUrl: 'https://science.nasa.gov/apod/?date=030517',
  stages: [
    { steps: [{ mechanic: 'briefing', config: {
      image: 'assets/inspect-pipe/scene.webp', imageSmall: 'assets/inspect-pipe/scene-640.webp',
      from: 'שדר מהחצר',
      quote: '״הגשם נגמר, אבל השלולית לא זזה!״',
      lines: ['ליד השלולית יש פתח של צינור ניקוז.', 'מה קורה בפנים? אף אחד לא רואה.'],
      mission: 'המשימה שלכם: לגלות מה מקשה לראות בתוך הצינור.',
      cta: 'ניגשים לפתח'
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'pipe-light',
      title: 'מה רואים מהפתח?',
      goal: 'אפשר לראות את כל הצינור מבחוץ?',
      scene: cutScene, update: cutUpdate,
      init: { light: 0, leaves: false, tried: [], bend: false },
      hits: [
        { k: 'leaves', area: PIPE.leaves, label: 'העלים ליד הפתח' },
        { k: 'bend', area: PIPE.bend, label: 'הפנייה של הצינור' }
      ],
      controls: [{ c: 'light', type: 'seg', label: 'פנס', icon: 'spark', options: [{ v: 0, label: 'כבוי' }, { v: 1, label: 'חלש' }, { v: 2, label: 'חזק' }] }],
      prompt: 'סער מצביע על העלים. געו בהם.',
      coach: 'k:leaves',
      say: S1,
      act(s, a, t) {
        if (a.k === 'leaves') { s.leaves = true; return { toast: ['info', t.leaves, 3200], prompt: 'הדליקו פנס והסתכלו פנימה.', coach: 'c:light' }; }
        if (a.c === 'light') {
          s.light = a.v; if (a.v && !s.tried.includes(a.v)) s.tried.push(a.v);
          return a.v === 2 ? { toast: ['info', t.strong], prompt: 'מה רואים בפנייה? געו בה.', coach: 'k:bend' } : a.v === 1 ? { toast: ['info', t.weak] } : {};
        }
        if (a.k === 'bend') {
          if (s.light < 2) return { toast: ['info', s.light ? t.miss.weak : t.miss.dark] };
          s.bend = true; return { toast: ['hint', t.bend, 4000], done: true, play: 'find' };
        }
      },
      hints: { leaves: 'געו בעלים ליד הפתח.', light: 'בחרו פנס ״חזק״.', bend: 'געו בפנייה של הצינור.' },
      hint(s) { const H = this.hints; return !s.leaves ? [H.leaves, 'k:leaves'] : s.light < 2 ? [H.light, 'c:light'] : [H.bend, 'k:bend']; },
      conclusion: 'מהפתח רואים רק עד הפנייה. מה שאחריה נשאר בחושך.',
      rememberKey: 'light',
      discovery: { id: 'light', icon: 'question', text: 'מנקודה אחת לא רואים את כל הצינור: חושך ופנייה מסתירים.' },
      demo: [{ k: 'leaves' }, { k: 'bend' }, { toast: /חשוך/, what: 'too dark' }, { c: 'light', v: 1 }, { c: 'light', v: 2 }, { shot: '02a-light' }, { k: 'bend' }, { toast: /קו ישר/, what: 'light does not turn the bend' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'pipe-size',
      title: 'מצלמה בתוך הצינור',
      goal: 'כמה גדול? כמה רחוק?',
      scene: camScene, update: camUpdate,
      init: { step: 0, looked: false, counted: false },
      hits: [{ k: 'obj', area: [400, 200, 200, 160], label: 'מה שרואים בתמונה', show: s => !s.looked }],
      controls: [
        { c: 'fwd', label: 'מקדמים את המצלמה', icon: 'arrow', primary: true, show: s => s.looked && s.step < 2 },
        { c: 'count', label: 'סופרים חיבורים', icon: 'search', show: s => s.step === 2 && !s.counted }
      ],
      prompt: S2.prompt,
      coach: 'k:obj',
      say: S2,
      act(s, a, t) {
        if (a.k === 'obj') { s.looked = true; return { toast: ['info', t.look], prompt: 'קדמו את המצלמה וצפו.', coach: 'c:fwd' }; }
        if (a.c === 'fwd') { s.step += 1; return s.step === 2 ? { toast: ['hint', t.surprise, 4200], prompt: 'איך נדע כמה רחוק? יש בצינור חיבורים.', coach: 'c:count', play: 'oops' } : { toast: ['info', t.closer, 1500] }; }
        if (a.c === 'count') { s.counted = true; return { toast: ['good', t.count, 3400], done: true, play: 'find' }; }
      },
      hints: { look: 'געו במה שרואים בצינור.', fwd: 'לחצו ״מקדמים את המצלמה״.', count: 'לחצו ״סופרים חיבורים״.' },
      hint(s) { const H = this.hints; return !s.looked ? [H.look, 'k:obj'] : s.step < 2 ? [H.fwd, 'c:fwd'] : [H.count, 'c:count']; },
      conclusion: 'תמונה לבד לא מספרת גודל ומרחק. צריך משהו קבוע להשוואה.',
      rememberKey: 'size',
      discovery: { id: 'size', icon: 'search', text: 'בתמונה מבפנים צריך לדעת גם איפה צולמה וכמה רחוק.' },
      demo: [{ k: 'obj' }, { c: 'fwd' }, { shot: '03a-mid' }, { c: 'fwd' }, { toast: /אותו דבר/, what: 'the same thing looks huge up close' }, { c: 'count' }]
    } }] },

    { steps: [{ mechanic: 'tradeoff', config: {
      title: 'מה עושים עכשיו?',
      goal: 'מה איש התחזוקה צריך?',
      scene: fixScene, update: fixUpdate,
      prompt: 'נסו את שתי האפשרויות.',
      options: [
        { id: 'guess', label: 'מנקים את העלים בפתח', result: 'מהר וקל. אבל אולי החסימה בכלל עמוק יותר בצינור.', effect: 'guess', icon: 'question' },
        { id: 'check', label: 'קודם מבררים איפה הבעיה', result: 'מטפלים במקום הנכון. אבל צריך זמן וציוד.', effect: 'check', icon: 'clock' }
      ],
      conclusion: 'איש התחזוקה צריך לדעת איפה בדיוק הבעיה, לא רק שיש בעיה.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'צריך מידע על מיקום וגודל, בלי שאף אחד יכנס לצינור.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'גם בחלל יש פינות חשוכות.',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למצלמה של התחנה…',
      story: 'השמש בחלל חזקה מאוד. אבל מה קורה בצל?',
      console: { kind: 'sim', play: 'pipe-dark', title: 'מצלמת הבדיקה',
        scene: darkScene, update: darkUpdate,
        init: { looked: false, lamp: false },
        hits: [{ k: 'panel', area: [190, 150, 320, 160], label: 'הלוח בצל', show: s => !s.lamp }],
        controls: [{ c: 'lamp', label: 'מדליקים פנס', icon: 'spark', primary: true, show: s => s.looked && !s.lamp }],
        prompt: S3.prompt, coach: 'k:panel',
        say: S3,
        act(s, a, t) {
          if (a.k === 'panel') { s.looked = true; return { toast: ['hint', t.black, 3800], prompt: 'איך בכל זאת רואים?', coach: 'c:lamp', play: 'oops' }; }
          if (a.c === 'lamp') { s.lamp = true; return { toast: ['good', t.lamp, 3600], done: true, play: 'find' }; }
        },
        hints: { look: 'געו בלוח שבצל.', lamp: 'לחצו ״מדליקים פנס״.' },
        hint(s) { return !s.looked ? [this.hints.look, 'k:panel'] : [this.hints.lamp, 'c:lamp']; },
        demo: [{ k: 'panel' }, { toast: /כהה מאוד/, what: 'shade is very dark in space' }, { shot: '05a-console' }, { c: 'lamp' }] },
      where: 'בצל בחלל רואים רק מה שהאור מגיע אליו.',
      trueTag: 'זה קורה באמת',
      trueStory: 'במסלול סביב כדור הארץ כמעט אין אוויר שמפזר את אור השמש. לכן הצללים שם כהים מאוד, הרבה יותר מצל בכדור הארץ. בהליכות חלל יש פנסים על הקסדה.',
      source: 'מקור: NASA, תמונה אסטרונומית יומית (APOD)',
      promptBridge: 'מה דומה? געו בכל דבר מהחצר.',
      bridgeQ: 'הצינור והחלל: אותה חידה',
      earthHead: 'בצינור', earthHeadIcon: 'pipe',
      spaceHead: 'בחלל',
      pairs: [
        { id: 'dark', earth: 'החושך אחרי הפנייה', earthIcon: 'question', space: 'הצל הכהה ליד התחנה', spaceIcon: 'satellite', why: 'רואים רק מה שהאור מגיע אליו.' },
        { id: 'where', earth: 'תמונה מתוך הצינור', earthIcon: 'search', space: 'מצלמה על זרוע', spaceIcon: 'search', why: 'צריך לדעת מאיפה וכמה רחוק צילמו.' }
      ],
      sparkTitle: 'ומה עם סער?',
      spark: 'בחלל מתכננים איך לראות בחושך. מה תרצו לדעת על הצינור לפני שמחפשים רעיון?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, בחושך ובמקום צר רואים רק חלק.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'איש התחזוקה צריך לדעת מה קורה בתוך צינור חשוך עם פנייה, בלי שאף אחד יכנס אליו.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לאיש התחזוקה, לסער ולתלמידים.' },
        { icon: 'search', label: 'מה מקשה?', text: 'חושך, פנייה, ומרחק שלא יודעים.' },
        { icon: 'scale', label: 'מה הוא צריך?', text: 'לדעת איפה הבעיה ומה גודלה.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'ומה עוד הייתם רוצים לברר, לפני שחושבים על רעיונות?',
      hint: 'הסבירו לחבר: למה הפנס לא מאיר אחרי הפנייה?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

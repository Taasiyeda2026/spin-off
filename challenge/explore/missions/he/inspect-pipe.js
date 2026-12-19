// מרחב חקר: צילום בתוך צינור. כל הטקסט והנתונים של המשימה; הכללים קצרים ונשענים על הטקסטים שכאן.
// מקור התוכן: challenge/inspect-pipe.html (״צילום בתוך צינור״) ו״רמז מעולם החלל״ שבה.
// מסלול: משימה · מה רואים מהפתח (אור ופנייה) · מצלמה בתוך הצינור (גודל ומרחק) · מה חשוב? · שדר מהחלל (צל שחור) · האתגר נחשף.
import { initTheme, cutScene, cutUpdate, PIPE, camScene, camUpdate, fixScene, fixUpdate, darkScene, darkUpdate } from '../../art/inspect-pipe.js';
import { stationScene } from '../../space/art.js';

initTheme();

const S1 = {
  leaves: '״הנה מה שסותם!״ אבל אלה רק העלים שרואים מבחוץ.',
  weak: 'הפנס מאיר רק את ההתחלה.',
  strong: 'הפנס מאיר עמוק יותר בצינור.',
  bend: 'האור הישיר נעצר בפנייה.',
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
  black: 'כהה מאוד! בחלל כמעט אין אוויר שמפזר אור לתוך הצל.',
  lamp: 'עם פנס רואים רק מה שהאור מגיע אליו. יש כאן סדק קטן!',
  miss: { first: 'קודם הסתכלו על הלוח.' }
};

export default {
  id: 'inspect-pipe',
  layout: 'ref',
  domain: 'inspect',
  domainName: 'בדיקת מקומות',
  title: 'צילום בתוך צינור',
  article: 'inspect-pipe.html',
  domainHub: 'challenge-inspect.html',
  sourceUrl: 'https://science.nasa.gov/image-article/apod-2003-may-17-dark-sky-bright-sun/',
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
      predict:{q:'פנס חזק יאיר גם אחרי הפנייה?',options:[{v:'yes',label:'כן'},{v:'no',label:'לא',ok:true}],match:'צדקתם!',miss:'הפעם הפתיע!'},
      init: { light: 0, leaves: false, tried: [], bend: false },
      hits: [
        { k: 'leaves', area: PIPE.leaves, label: 'העלים ליד הפתח', show: s => !s.bend },
        { k: 'bend', area: PIPE.bend, label: 'הפנייה של הצינור', show: s => s.light === 2 && !s.bend }
      ],
      controls: [{ c: 'light', type: 'seg', label: 'פנס', icon: 'spark', options: [{ v: 0, label: 'כבוי' }, { v: 1, label: 'חלש' }, { v: 2, label: 'חזק' }] }],
      readout: s => [
        { icon: 'spark', label: 'עוצמת אור', value: s.light === 0 ? 'חשוך בפנים' : s.light === 1 ? 'תחילת הצינור מוארת' : 'אור חזק פנימה', tone: s.light === 2 ? 'warn' : s.light === 1 ? 'cool' : 'dim' }
      ],
      prompt: 'געו בעלים שבפתח הצינור.',
      say: S1,
      act(s, a, t) {
        if (a.k === 'leaves') { s.leaves = true; return { toast: ['info', t.leaves, 3200], prompt: 'הדליקו פנס והסתכלו פנימה.' }; }
        if (a.c === 'light') {
          s.light = a.v; if (a.v && !s.tried.includes(a.v)) s.tried.push(a.v);
          return a.v === 2 ? { toast: ['info', t.strong], prompt: 'מה רואים בפנייה? געו בה.' } : a.v === 1 ? { toast: ['info', t.weak] } : {};
        }
        if (a.k === 'bend') {
          if (s.light < 2) return { toast: ['info', s.light ? t.miss.weak : t.miss.dark] };
          s.bend = true; return { toast: ['hint', t.bend, 4000], done: true, play: 'find' };
        }
      },
      hints: { leaves: 'געו בעלים ליד הפתח.', light: 'בחרו פנס ״חזק״.', bend: 'געו בפנייה של הצינור.' },
      hint(s) { const H = this.hints; return !s.leaves ? [H.leaves, 'k:leaves','מה רואים ליד הפתח?'] : s.light < 2 ? [H.light, 'c:light','מה משתנה כשמחזקים את הפנס?'] : [H.bend, 'k:bend','האם האור מגיע מעבר לפנייה?']; },
      conclusion: 'מעבר לפנייה האור הישיר אינו מגיע.',
      rememberKey: 'light',
      discovery: { id: 'light', icon: 'question', text: 'חושך ופנייה מסתירים חלק מהצינור.' },
      demo: [{c:'predict',v:'no'}, { k: 'leaves' }, { c: 'light', v: 1 }, { c: 'light', v: 2 }, { shot: '02a-light' }, { k: 'bend' }, { toast: /נעצר בפנייה/, what: 'light does not turn the bend' }]
    } }] },

    { steps: [{ mechanic: 'sim', config: {
      play: 'pipe-size',
      title: 'מצלמה בתוך הצינור',
      goal: 'איך יודעים כמה רחוק?',
      scene: camScene, update: camUpdate,
      predict: { q: 'העלים נראים קטנים. מה אפשר לדעת?', options: [
        {v:'small',label:'הערמה קטנה'},
        {v:'unknown',label:'עדיין לא יודעים',ok:true}
      ], match:'התמונה לבדה לא מספיקה.',miss:'נבדוק מה משתנה כשמתקרבים.' },
      init: { step: 0, looked: false, counted: false, marked: [] },
      hits: [{ k: 'obj', area: [380, 220, 240, 175], label: 'ערמת העלים', show: s => !s.looked }],
      controls: [
        { c: 'fwd', label: 'מתקדמים מטר', icon: 'arrow', primary: true, show: s => s.looked && s.step < 3 },
        { c: 'back', label: 'חוזרים מטר', icon: 'arrow', show: s => s.step > 0 && !s.counted },
        { c: 'count', type: 'seg', label: 'כמה מטרים מהפתח?', options: [
          {v:'1',label:'1'}, {v:'3',label:'3'}, {v:'5',label:'5'}
        ], show: s => s.step === 3 && !s.counted }
      ],
      readout: s => [{ icon: 'search', label: 'מרחק מהפתח', value: `${s.step} מ׳`, tone: s.step === 3 ? 'good' : s.step > 0 ? 'cool' : 'dim' }],
      prompt: 'געו בערמת העלים במרכז הצינור.',
      say: {look:'איך ייראו הטבעות כשנתקרב?',move:'הטבעות והעלים גדלים יחד.',wrong:'בדקו כמה צעדים של מטר עברתם.',right:'שלושה מטרים. העלים לא גדלו.'},
      act(s,a,t) {
        if(a.k==='obj'){s.looked=true;return {prompt:'לחצו ״מתקדמים מטר״ והשוו את התמונה.',toast:['info',t.look]};}
        if(a.c==='fwd' && s.step<3){s.step++;return {prompt:s.step===3?'בחרו כמה מטרים המצלמה עברה.':'לחצו ״מתקדמים מטר״ והשוו שוב.',toast:['info',t.move]};}
        if(a.c==='back' && s.step>0){s.step--;return {prompt:'לחצו ״מתקדמים מטר״ והשוו שוב.',silent:true};}
        if(a.c==='count' && s.step===3){
          if(a.v!=='3')return {toast:['info',t.wrong]};
          s.counted=true;return {toast:['good',t.right],done:true,play:'find'};
        }
      },
      hint(s){return !s.looked?['געו בעלים.','k:obj','מה רואים במרכז הצינור?']:s.step<3?['התקדמו מטר.','c:fwd','מה גדל יחד עם העלים?']:['בחרו 3.','c:count','כל צעד היה מטר. כמה צעדים עברתם?'];},
      conclusion:'קרוב נראה גדול יותר. מרחק ידוע עוזר להבין את התמונה.',
      rememberKey:'size',
      discovery:{id:'size',icon:'search',text:'גודל בתמונה תלוי במרחק המצלמה.'},
      demo:[{c:'predict',v:'unknown'},{k:'obj'},{c:'fwd'},{c:'fwd'},{shot:'03a-mid'},{c:'fwd'},{c:'count',v:'1'},{toast:/צעדים/},{c:'count',v:'3'},{toast:/שלושה מטרים/}]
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
      think:'מה יודעים בכל אפשרות, ומה עדיין חסר?',
      need:{q:'מה חסר לאיש התחזוקה?',think:'העלים בחוץ אינם מספרים מה קורה בפנים.',hint:'בחרו מידע על המקום והגודל.',options:[
        {label:'לדעת כמה עלים יש בחצר',why:'זה לא מגלה מה יש עמוק בצינור.'},
        {label:'לדעת מתי ירד הגשם',why:'זה לא מגלה היכן החסימה.'},
        {label:'לדעת איפה החסימה ומה גודלה',ok:true,why:'כך יודעים מה לבדוק בלי להיכנס.'}
      ]},
      conclusion: 'צריך לאתר את מקום הבעיה.',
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
        hits: [{ k: 'panel', area: [190, 175, 245, 165], label: 'הלוח בצל', show: s => !s.lamp }],
        controls: [{ c: 'lamp', label: 'מדליקים פנס', icon: 'spark', primary: true, show: s => s.looked && !s.lamp }],
        prompt: S3.prompt,
        say: S3,
        act(s, a, t) {
          if (a.k === 'panel') { s.looked = true; return { toast: ['hint', t.black, 3800], prompt: 'איך בכל זאת רואים?', play: 'oops' }; }
          if (a.c === 'lamp') { s.lamp = true; return { toast: ['good', t.lamp, 3600], done: true, play: 'find' }; }
        },
        hints: { look: 'געו בלוח שבצל.', lamp: 'לחצו ״מדליקים פנס״.' },
        hint(s) { return !s.looked ? [this.hints.look, 'k:panel','מה קשה לראות באזור המוצל?'] : [this.hints.lamp, 'c:lamp','מה יכול לשנות את כמות האור?']; },
        demo: [{ k: 'panel' }, { toast: /כהה מאוד/, what: 'shade is very dark in space' }, { shot: '05a-console' }, { c: 'lamp' }] },
      where: 'בצל בחלל רואים רק מה שהאור מגיע אליו.',
      trueTag: 'זה קורה באמת',
      trueStory: 'בחלל כמעט אין אוויר שמפזר אור. הצל כהה מאוד. אסטרונאוטים משתמשים בפנסי קסדה.',
      source: 'מקור: NASA, תמונה אסטרונומית יומית (APOD)',
      promptBridge: 'בחרו דבר מהחצר ואז את התאום שלו בחלל.',
      bridgeQ: 'הצינור והחלל: אותה חידה',
      earthHead: 'בצינור', earthHeadIcon: 'pipe',
      spaceHead: 'בחלל',
      pairs: [
        { id: 'dark', earth: 'החושך אחרי הפנייה', earthIcon: 'question', space: 'הצל הכהה ליד התחנה', spaceIcon: 'satellite', why: 'רואים רק מה שהאור מגיע אליו.' },
        { id: 'where', earth: 'תמונה מתוך הצינור', earthIcon: 'search', space: 'מצלמה על זרוע', spaceIcon: 'search', why: 'צריך לדעת מאיפה וכמה רחוק צילמו.' }
      ],
      decoys:[{space:'השמש חזקה מאוד',spaceIcon:'spark',why:'אור חזק אינו עוזר אם הוא לא מגיע למקום.'}],
      sparkTitle: 'ומה עם סער?',
      spark: 'מה עוד תרצו לברר על הצינור?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'גם בחלל, הצל מגביל את מה שהמצלמה רואה.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'איש התחזוקה צריך לדעת מה קורה בתוך צינור חשוך עם פנייה, בלי שאף אחד ייכנס אליו.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לאיש התחזוקה, לסער ולתלמידים.' },
        { icon: 'search', label: 'מה מקשה?', text: 'חושך, פנייה, ומרחק שלא יודעים.' },
        { icon: 'scale', label: 'מה הוא צריך?', text: 'לדעת איפה הבעיה ומה גודלה.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'בחרו שאלת חקר. בהמשך גבשו רעיון משלכם בכיתה.',
      ask:['איך מודדים מרחק בתמונה?','מה יש אחרי הפנייה?','מה גורם לצינורות להיסתם?'],
      hint: 'הסבירו לחבר: למה קשה לראות אחרי הפנייה?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

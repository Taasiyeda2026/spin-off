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
  prompt: 'געו בלוח השירות שהמצלמה צריכה לבדוק.',
  black: 'בלי תאורה קשה להבחין בפרטים באזור המוסתר.',
  lamp: 'התאורה שבקצה המצלמה מאירה את הלוח וחושפת סדק קטן.',
  miss: { first: 'קודם הסתכלו על לוח השירות.' }
};

export default {
  id: 'inspect-pipe',
  layout: 'ref',
  domain: 'inspect',
  domainName: 'בדיקת מקומות',
  title: 'צילום בתוך צינור',
  article: 'inspect-pipe.html',
  domainHub: 'challenge-inspect.html',
  sourceUrl: 'https://technology.nasa.gov/patent/GSC-TOPS-360',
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
      need:{q:'איזו החלטה מתאימה לפי מה שגיליתם?',think:'השוו בין מה שכל פעולה מגלה, ומה עדיין לא יודעים לפני שמחליטים מה לתקן.',hint:'בחרו בדרך שמביאה מידע על החסימה לפני שמחליטים איך לטפל בה.',options:[
        {label:'לנקות רק את העלים שרואים בפתח',why:'העלים שבחוץ לא מגלים אם יש חסימה עמוקה יותר.'},
        {label:'להחליף את כל הצינור מיד',why:'אין עדיין מידע שמראה שהצינור פגום או שצריך להחליף אותו.'},
        {label:'לבדוק עם מצלמה היכן החסימה ומה מצבה',ok:true,why:'נכון. קודם מאתרים את החסימה ומבינים מה רואים; אחר כך בוחרים טיפול מתאים.'}
      ]},
      conclusion: 'קודם מאתרים את החסימה ומבינים את מצבה. רק אחר כך מחליטים אם לנקות, לתקן או להחליף חלק.',
      rememberKey: 'why',
      discovery: { id: 'need', icon: 'scale', text: 'לפני שבוחרים טיפול, צריך לדעת היכן החסימה ומה מצבה.' }
    } }] },

    { steps: [{ mechanic: 'transmission', config: {
      title: 'שדר מהחלל',
      goal: 'איך בודקים אזור צר ומוסתר בלי להגיע אליו?',
      scene: stationScene,
      incoming: 'שדר נכנס מהחלל',
      promptIncoming: 'מתחברים למערכת הבדיקה של NASA…',
      story: 'בחלקים של חללית יש אזורים צרים ומוסתרים שקשה לראות מבחוץ. איך אפשר לבדוק אותם בלי שאסטרונאוט יגיע אליהם?',
      console: { kind: 'sim', play: 'pipe-dark', title: 'בודקים אזור מוסתר',
        scene: darkScene, update: darkUpdate,
        init: { looked: false, lamp: false },
        hits: [{ k: 'panel', area: [190, 175, 245, 165], label: 'הלוח בצל', show: s => !s.lamp }],
        controls: [{ c: 'lamp', label: 'מדליקים פנס', icon: 'spark', primary: true, show: s => s.looked && !s.lamp }],
        prompt: S3.prompt,
        say: S3,
        act(s, a, t) {
          if (a.k === 'panel') { s.looked = true; return { toast: ['hint', t.black, 3800], prompt: 'איך המצלמה יכולה לראות פרטים באזור הזה?', play: 'oops' }; }
          if (a.c === 'lamp') { s.lamp = true; return { toast: ['good', t.lamp, 3600], done: true, play: 'find' }; }
        },
        hints: { look: 'געו בלוח השירות.', lamp: 'הפעילו את תאורת המצלמה.' },
        hint(s) { return !s.looked ? [this.hints.look, 'k:panel','אילו פרטים קשה לראות?'] : [this.hints.lamp, 'c:lamp','מה יכול לעזור למצלמה לראות באזור חשוך?']; },
        demo: [{ k: 'panel' }, { toast: /בלי תאורה/, what: 'the hidden area needs camera lighting' }, { shot: '05a-console' }, { c: 'lamp' }] },
      where: 'בצינור ובחללית הסביבה שונה, אבל יש קושי דומה: אזור צר ומוסתר שאי אפשר לראות מבחוץ. NASA פיתחה לשם כך את VIPIR — מצלמת בדיקה גמישה שמגיעה למקומות כאלה.',
      trueTag: 'טכנולוגיה אמיתית של NASA',
      trueStory: 'VIPIR היא מערכת בדיקה מרחוק שפותחה ב־NASA. בקצה צינור גמיש נמצאת מצלמה זעירה שאפשר לכוון סביב פינות ולהכניס לפתחים צרים. בקצה יש גם תאורה, ומנגנון סימון עוזר לעקוב אחרי אורך הצינור שהוכנס. כך אפשר לקבל תמונה של אזור מוסתר ולבדוק אותו בלי שאסטרונאוט יגיע אליו בעצמו.',
      source: 'מקור: NASA — VIPIR, מערכת בדיקה גמישה לחלל',
      promptBridge: 'חברו בין הקושי בצינור לבין היכולת של VIPIR שעוזרת להתמודד עם קושי דומה. שימו לב: הסביבה שונה, אבל עקרון הבדיקה דומה.',
      bridgeQ: 'מה אפשר ללמוד ממערכת VIPIR כדי לבדוק את הצינור?',
      earthHead: 'בצינור', earthHeadIcon: 'pipe',
      spaceHead: 'במערכת VIPIR של NASA',
      pairs: [
        { id: 'bend', earth: 'הצינור צר ויש בו פנייה', earthIcon: 'search', space: 'צינור גמיש שמכוון את קצה המצלמה', spaceIcon: 'search', why: 'אפשר להכניס את המצלמה לפתח צר ולכוון אותה סביב פינה.' },
        { id: 'light', earth: 'בתוך הצינור חשוך', earthIcon: 'spark', space: 'תאורה קטנה בקצה מצלמת VIPIR', spaceIcon: 'spark', why: 'התאורה מאירה את האזור שהמצלמה מצלמת.' },
        { id: 'distance', earth: 'צריך לדעת כמה רחוק הממצא מהפתח', earthIcon: 'scale', space: 'סימוני מיקום על מנגנון הכנסת המצלמה', spaceIcon: 'scale', why: 'הסימונים עוזרים לעקוב אחרי אורך הצינור שנכנס ולהעריך היכן המצלמה נמצאת.' }
      ],
      decoys:[{space:'מצלמה קבועה מחוץ לחללית',spaceIcon:'satellite',why:'מצלמה קבועה אינה יכולה להיכנס לפתח צר או לשנות כיוון סביב פינה.'}],
      sparkTitle: 'איך מתאימים את הרעיון לצינור?',
      spark: 'איזה חלק מ־VIPIR יכול לעזור לבדוק את הצינור, ומה צריך לשנות כדי להתמודד עם מים ולכלוך?',
      rememberKey: 'space',
      discovery: { id: 'space', icon: 'satellite', text: 'מצלמה גמישה עם תאורה וסימון מיקום יכולה לבדוק אזור צר ומוסתר מרחוק.' }
    } }] },

    { steps: [{ mechanic: 'summary', config: {
      title: 'האתגר נחשף',
      done: 'סגרתם את התיק!',
      problemLabel: 'הבעיה במשפט אחד',
      problem: 'צריך דרך בטוחה לבדוק את פנים צינור הניקוז, לזהות אם יש חסימה, ולדעת היכן היא ומה גודלה — בלי שאדם ייכנס אליו.',
      facts: [
        { icon: 'person', label: 'למי עוזרים?', text: 'לאיש התחזוקה, שאחראי להחזיר את הניקוז לפעולה ולשמור על בטיחות החצר.' },
        { icon: 'search', label: 'מה מקשה?', text: 'הצינור צר, חשוך ומתעקל; מבחוץ אי אפשר לראות מה קורה מעבר לפנייה.' },
        { icon: 'scale', label: 'איזה מידע חסר?', text: 'תמונה מתוך הצינור, מיקום הממצא והמרחק שלו מהפתח.' }
      ],
      collected: n => `${n} גילויים בתיק החקירה שלכם`,
      open: 'בחרו שאלת חקר אחת והשתמשו בממצאים כדי לתכנן דרך בדיקה בטוחה.',
      ask:['איך מצלמה גמישה יכולה לעבור בפנייה בצינור?','איך אפשר לדעת מה המרחק של המצלמה מהפתח?','איך מגינים על המצלמה מפני מים ולכלוך?'],
      hint: 'למה לא מספיק לדעת שיש שלולית? איזה מידע צריך כדי לבחור טיפול?',
      replay: 'משחקים שוב',
      back: 'חזרה לכתבה',
      more: 'נושאים נוספים בתחום'
    } }] }
  ]
};

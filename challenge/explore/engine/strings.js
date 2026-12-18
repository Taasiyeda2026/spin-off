// Interface strings of the engine, per language. Mission content lives in missions/<lang>/.
// Arabic is prepared as a slot: add an `ar` object with the same keys and missions/ar/<id>.js.
export const STRINGS = {
  he: {
    stages: ['המשימה', 'ניסוי ראשון', 'ניסוי שני', 'מה חשוב?', 'שדר מהחלל', 'האתגר נחשף'],
    backToArticle: 'חזרה לכתבה',
    hint: 'רמז',
    noMoreHints: 'זה הרמז האחרון. נסו בעצמכם!',
    restart: 'התחלה מחדש',
    restartAsk: 'להתחיל את המשימה מההתחלה?',
    yes: 'כן, מההתחלה',
    no: 'להמשיך',
    soundOn: 'צליל פועל',
    soundOff: 'צליל כבוי',
    next: 'ממשיכים',
    stageOf: (n, t) => `שלב ${n} מתוך ${t}`,
    progress: 'התקדמות המשימה',
    notFound: 'המשימה לא נמצאה.',
    toChallenges: 'לכל האתגרים',
    loading: 'מתחברים למרכז הבקרה…',
    found: (a, b) => `${a} מתוך ${b}`,
    why: 'המטרה:',
    caseFile: 'תיק החקירה: גילויים שנאספו',
    newDiscovery: 'גילוי חדש לתיק החקירה',
    gotIt: 'הבנתי',
    close: 'סגירה',
    readConclusion: 'קראו את המסקנה, ואז ממשיכים.'
  }
};

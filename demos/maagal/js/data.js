/* All studio content lives here, so copy changes never touch layout or logic.
   DEMO DATA: the studio, schedule and class details are fictional and labeled as a demo on the page. */

/** Builds an Unsplash image URL at a given width. Photos are free to use under the Unsplash license. */
const unsplash = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`;

window.STUDIO = {
  name: "מעגל",
  tagline: "סטודיו לאימונים",
  // No real number yet: WhatsApp opens the contact picker with the message ready (wa.me/?text=).
  whatsappNumber: "",

  workouts: [
    {
      id: "yoga",
      name: "יוגה",
      en: "Yoga",
      inspiration: "לנשום עמוק. להגיע רחוק.",
      description:
        "שיעור זורם שמחבר נשימה ותנועה. עובדים על יציבה, גמישות ושקט בראש, בקצב שמתאים לכל אחד ואחת על המזרן.",
      duration: "60 דק׳",
      intensity: 2,
      forWhom: "מתחילים ומתקדמים",
      tint: "#c9b7a2",
      image: "1552196563-55cd4e45efb3",
      alt: "מתאמנת יושבת בישיבה מזרחית על מזרן יוגה מול קיר בהיר",
    },
    {
      id: "reformer",
      name: "פילאטיס מכשירים",
      en: "Reformer",
      inspiration: "שליטה קטנה, שינוי גדול.",
      description:
        "אימון על מכשירי רפורמר עם התנגדות של קפיצים. מחזקים את מרכז הגוף, משפרים יציבה ולומדים לזוז מדויק.",
      duration: "50 דק׳",
      intensity: 3,
      forWhom: "קבוצות קטנות, עד 8",
      tint: "#b8977a",
      image: "1747238415033-b74eec07eb59",
      alt: "מתאמנת על מכשיר רפורמר בסטודיו בהיר עם קשתות",
    },
    {
      id: "spinning",
      name: "ספינינג",
      en: "Spinning",
      inspiration: "כל סיבוב מקרב אותך.",
      description:
        "רכיבה קבוצתית על אופני כושר עם מוזיקה שמכתיבה את הקצב. עליות, ספרינטים ושחרור, ואתם מחליטים על ההתנגדות.",
      duration: "45 דק׳",
      intensity: 4,
      forWhom: "כל הרמות",
      tint: "#a9805f",
      image: "1520877880798-5ee004e3f11e",
      alt: "קבוצת מתאמנות רוכבת על אופני ספינינג מול קיר בטון",
    },
    {
      id: "strength",
      name: "אימון כוח",
      en: "Strength",
      inspiration: "חזקים יותר מאתמול.",
      description:
        "עבודה עם מוטות, משקולות וקטלבלים בטכניקה נכונה. בונים כוח בהדרגה, עם ליווי צמוד של המדריכה לכל תרגיל.",
      duration: "55 דק׳",
      intensity: 4,
      forWhom: "מתחילים עם ליווי",
      tint: "#8c6b55",
      image: "1733077151330-a6f3a257926b",
      alt: "מתאמנת מרימה משקולת יד על רקע לבן",
    },
    {
      id: "toning",
      name: "חיטוב",
      en: "Toning",
      inspiration: "התמדה היא הסוד.",
      description:
        "אימון מעגלי עם משקולות קלות, גומיות ומשקל גוף. מעצבים ומחזקים את כל הגוף, עם הרבה חזרות והרבה אנרגיה.",
      duration: "45 דק׳",
      intensity: 3,
      forWhom: "כל הרמות",
      tint: "#d2b896",
      image: "1730833545255-dafb71528422",
      alt: "מתאמנת עם משקולת יד על הכתף, רקע לבן",
    },
    {
      id: "hiit",
      name: "HIIT",
      en: "HIIT",
      inspiration: "קצר, חזק, שווה.",
      description:
        "אינטרוולים בעצימות גבוהה עם הפסקות קצרות. אימון שמעלה דופק, משפר סיבולת ונגמר לפני שהספקתם להתעייף ממנו.",
      duration: "30 דק׳",
      intensity: 5,
      forWhom: "מתאמנים עם ניסיון",
      tint: "#b88a5e",
      image: "1571019613454-1cb2f99b2d8b",
      alt: "מתאמנת מבצעת תרגיל קפיצה באימון אינטרוולים",
    },
    {
      id: "mobility",
      name: "מתיחות ומוביליטי",
      en: "Stretch",
      inspiration: "גמישות היא גם חוזק.",
      description:
        "שיעור רגוע לשחרור מפרקים ושרירים. משלים כל אימון אחר, ועוזר לגוף להתאושש ולזוז בלי כאב.",
      duration: "40 דק׳",
      intensity: 1,
      forWhom: "לכולם",
      tint: "#ddd0bf",
      image: "1733077151425-67af89045a9f",
      alt: "מתאמנת בבגדים בהירים מותחת רגל על מזרן ליד חלון",
    },
    {
      id: "boxing",
      name: "אגרוף",
      en: "Boxing",
      inspiration: "להוציא הכול, ולצאת קלים.",
      description:
        "שילובי אגרופים על שק ופדים, עבודת רגליים וליבה. משחרר לחץ, בונה ביטחון ושורף המון אנרגיה.",
      duration: "50 דק׳",
      intensity: 4,
      forWhom: "כל הרמות, כפפות במקום",
      tint: "#7e5d4a",
      image: "1593352216894-89108a0d2653",
      alt: "מתאמנת עם כפפות אגרוף בסטודיו בהיר",
    },
  ],

  /* Demo weekly schedule: day index 0 = Sunday. */
  days: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי"],
  schedule: [
    { day: 0, time: "07:00", id: "yoga" },
    { day: 0, time: "09:00", id: "reformer" },
    { day: 0, time: "18:30", id: "spinning" },
    { day: 0, time: "19:30", id: "strength" },
    { day: 1, time: "07:00", id: "hiit" },
    { day: 1, time: "10:00", id: "mobility" },
    { day: 1, time: "18:00", id: "reformer" },
    { day: 1, time: "19:30", id: "boxing" },
    { day: 2, time: "07:00", id: "spinning" },
    { day: 2, time: "09:00", id: "toning" },
    { day: 2, time: "18:30", id: "yoga" },
    { day: 2, time: "20:00", id: "strength" },
    { day: 3, time: "07:00", id: "reformer" },
    { day: 3, time: "10:00", id: "yoga" },
    { day: 3, time: "18:00", id: "hiit" },
    { day: 3, time: "19:00", id: "toning" },
    { day: 4, time: "07:00", id: "strength" },
    { day: 4, time: "09:00", id: "mobility" },
    { day: 4, time: "18:30", id: "boxing" },
    { day: 4, time: "19:30", id: "spinning" },
    { day: 5, time: "08:00", id: "yoga" },
    { day: 5, time: "09:30", id: "reformer" },
    { day: 5, time: "10:30", id: "toning" },
  ],

  /* Mood board (Pinterest-style collage) of the studio */
  board: [
    { image: "1747239069226-55382c570116", alt: "תרגיל רגליים עם רצועות על מכשיר רפורמר", caption: "רפורמר" },
    { image: "1717500252297-b09508db7ceb", alt: "חדר מכשירי פילאטיס עם צמחייה ואור יום", caption: "אור טבעי" },
    { image: "1747239202356-764770773c9a", alt: "מתאמנת מותחת יד על רפורמר מול קשתות לבנות", caption: "תנועה מדויקת" },
    { image: "1575052814086-f385e2e2ad1b", alt: "מתאמנת בתנוחת יוגה בחדר עם עץ וחלונות", caption: "נשימה" },
    { image: "1783841193384-4269c68aa050", alt: "חלל סטודיו מעוצב עם מכשירי רפורמר", caption: "החלל" },
    { image: "1747240549807-fc3962949818", alt: "תרגיל פלאנק על מכשיר רפורמר", caption: "כוח שקט" },
    { image: "1761971975724-31001b4de0bf", alt: "חדר יוגה מינימליסטי עם יצירת אמנות על הקיר", caption: "שקט" },
  ],

  /* General answers only: no invented studio policies (prices, cancellation rules). */
  faq: [
    {
      q: "מה כדאי להביא לאימון?",
      a: "בגדים נוחים, בקבוק מים ומגבת קטנה. לפילאטיס מכשירים מומלץ להגיע עם גרביים עם גריפ.",
    },
    {
      q: "אני מתחילה מאפס. זה מתאים לי?",
      a: "כן. בשיעור הראשון המדריכה מכירה אותך, מסבירה את המכשירים ומתאימה את התרגילים לרמה שלך.",
    },
    {
      q: "אפשר להתאמן בהריון או אחרי פציעה?",
      a: "בהרבה מקרים כן, באישור רופא. חשוב לעדכן את המדריכה לפני השיעור כדי שתתאים לך תרגילים.",
    },
    {
      q: "איך קובעים שיעור ניסיון?",
      a: "בוחרים אימון ושעה נוחה בטופס שבתחתית העמוד, וההודעה נפתחת מוכנה בוואטסאפ.",
    },
  ],

  values: [
    { title: "קבוצות קטנות", text: "מספיק קטנות כדי שהמדריכה תראה כל אחד ואחת, ותתקן בזמן." },
    { title: "שיעור ניסיון בלי התחייבות", text: "באים, מנסים אימון אחד, ומחליטים בנחת אם זה בשבילכם." },
    { title: "מסלול שמתאים לכם", text: "משלבים בין אימונים במהלך השבוע, לפי המטרה והקצב שלכם." },
  ],

  unsplash,
};

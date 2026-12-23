/**
 * CLIENT CONFIGURATION
 * --------------------
 * Change client-specific content here. Keep quotation marks and commas intact.
 * File paths are relative so this template works inside /khwahish/ or any folder.
 */

window.INVITATION_CONFIG = {
  site: {
    title: "Aawaiz & Faiza | Wedding Invitation",
    description:
      "Join us to celebrate the wedding of Aawaiz & Faiza — Sunday, 10th January 2027 Inshallah.",
  },

  couple: {
    groomInitial: "A",
    brideInitial: "F",
    groom: {
      name: "Aawaiz",
      relation: "Son of",
      parents: "Mrs. & Mr. Mohd. Amjad",
      grandRelation: "Grandson of",
      grandparents: "Late Mrs. & Mr. Abdul Hamid",
    },
    bride: {
      name: "Faiza",
      relation: "Daughter of",
      parents: "Mrs. & Mr. Mansoor Javed",
      grandRelation: "Granddaughter of",
      grandparents: "Late Mrs. & Mr. Al-Haj Masood Ahmed",
    },
  },

  copy: {
    bismillah: "﷽",
    bismillahTranslation:
      "",
    welcomeLine: "We request the honour of your\npresence at the Walima of",
    invitation:
      "",
    heroClosing:
      "as they begin their forever in\nfaith and love.",
    welcomeTitle: "A Blessed Beginning",
    welcomeBody:
      "With hearts full of gratitude, we warmly invite you to join us as we celebrate this beautiful beginning with the love, prayers, and blessings of our families.",
    gifts:
      "With duas and best wishes from family, relatives & friends",
    closing: "We can’t wait to celebrate with you.",
    dua: "بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    duaTranslation:
      "May Allah bless you both, shower His blessings upon you, and join you together in goodness.",
  },

  wedding: {
    // Use a valid ISO date with the local UTC offset for an accurate countdown.
    isoDate: "2027-01-10T20:00:00+05:30",
    date: "Sunday, January 10, 2027 Inshallah",
    day: "Sunday",
    time: "08:00 PM",
    timezone: "IST",
  },

  media: {
    // Replace these two files inside the /media folder.
    introVideo: "./media/intro-placeholder.mp4",
    introPoster:
      "./media/intro-placeholder.webp",
    music: "./media/music-placeholder.mp3",

    // Replace gallery URLs with your own hosted files or image URLs.
    gallery: [
      {
        src: "./media/gallery/01.webp?v=4",
        alt: "Aawaiz & Faiza Wedding Moment",
        caption: "",
      },
      {
        src: "./media/gallery/02.webp?v=5",
        alt: "Aawaiz & Faiza Celebration",
        caption: "",
      },
      {
        src: "./media/gallery/03.webp?v=3",
        alt: "Aawaiz & Faiza Portrait",
        caption: "",
      },
    ],
  },

  program: [
    {
      time: "08:00 PM",
      title: "Guest Arrival",
      note: "An evening made special by your presence",
    },
    {
      time: "08:30 PM",
      title: "Dinner Service",
      note: "A grand banquet beneath the chandeliers",
    },
    {
      time: "09:00 PM",
      title: "Evening Celebration",
      note: "Togetherness, laughter & beautiful memories",
    },
    {
      time: "11:00 PM",
      title: "Farewell",
      note: "Thank you for being part of our special day",
    },
  ],

  venue: {
    name: "The Vedanta Farms, Nayab Hall",
    address:
      "Delhi Meerut Expressway",
    mapUrl: "https://maps.app.goo.gl/z9VAux7LE7CRc8Jn7?g_st=iw",
  },

dressCode: {
  title: "Festive Formal",
  description:
    "Traditional or formal attire is encouraged. Sarees, lehengas, anarkalis, sherwanis, kurtas, suits, and formal dresses are all welcome. We kindly ask guests to avoid overly casual attire and white or ivory.",
  swatches: [
    "#7A1F2B",
    "#234638",
    "#C49A56",
    "#7A4968",
    "#31506B",
  ],
},

  preWeddingEvents: [
    {
      name: "Nikkah Ceremony",
      date: "January 7 Inshallah",
      time: "8:00 PM",
      location: "The Grandeur by Lavanya, Moti Nagar, Delhi",
      mapLink: "https://maps.app.goo.gl/j2GdTjqTrvrHyCd69?g_st=iw",
    },
    {
      name: "Walima",
      date: "Sunday, January 10, 2027 Inshallah",
      time: "8:00 PM",
      location: "The Vedanta Farms, Nayab Hall, Delhi Meerut Expressway",
      mapLink: "https://maps.app.goo.gl/z9VAux7LE7CRc8Jn7?g_st=iw",
    },
  ],

  rsvp: {
    deadline: "Kindly respond by December 20, 2026 Inshallah",
    contact: "For assistance, call +91 98765 43210",
    fields: {
      name: "Your full name",
      email: "Email address",
      attendance: ["Joyfully accepts", "Regretfully declines"],
      guests: ["1 guest", "2 guests", "3 guests", "4 guests"],
      note: "Dietary notes or a message for the couple",
    },
  },

  nikkah: {
    eyebrow: "The Sacred Solemnisation",
    title: "The Nikkah Ceremony",
    badge: "THE NIKKAH OF",
    couple: "Aawaiz & Faiza",
    welcomeLine: "We request the honour of your presence at the Nikkah of",
    closingLine: "as they begin their forever in faith and love.",
    groom: {
      name: "Aawaiz",
      relation: "Son of",
      parents: "Mrs. & Mr. Mohd. Amjad",
      grandRelation: "Grandson of",
      grandparents: "Late Mrs. & Mr. Abdul Hamid",
    },
    bride: {
      name: "Faiza",
      relation: "Daughter of",
      parents: "Mrs. & Mr. Mansoor Javed",
      grandRelation: "Granddaughter of",
      grandparents: "Late Mrs. & Mr. Al-Haj Masood Ahmed",
    },
    date: "Thursday, January 7, 2027 Inshallah",
    time: "08:00 PM",
    venue: "The Grandeur by Lavanya, Moti Nagar, Delhi",
    mapUrl: "https://maps.app.goo.gl/j2GdTjqTrvrHyCd69?g_st=iw",
    dua: "بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    duaTranslation: "May Allah bless you both, shower His blessings upon you, and join you together in goodness.",
    note: "Your prayers, blessings, and presence are the greatest gifts we could ever ask for.",
  },

theme: {
  ivory: "#F1E3CE",       /* warm candlelit cream */
  plum: "#3A070C",        /* deepest burgundy */
  lavender: "#6F0B17",    /* wine red */
  mauve: "#A51520",       /* rose/crimson accent */
  lilac: "#D0B294",       /* warm nude / muted beige */
  champagne: "#C9A35F",   /* antique gold */
},
};

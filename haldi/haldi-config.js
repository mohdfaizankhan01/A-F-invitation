/**
 * HALDI INVITATION · CONTENT
 * --------------------------
 * Everything a family member may want to change lives here.
 * Keep the quotation marks and commas. Paths are relative to /haldi/.
 */
window.HALDI_CONFIG = {
  site: {
    url: "https://a-f-invitation.netlify.app/haldi/",
    mainInviteUrl: "../",
  },

  groom: {
    initial: "A",
    name: "Aawaiz",
    parents: "Mrs. & Mr. Mohd. Amjad",
    grandparents: "Late Mrs. & Mr. Abdul Hamid",
  },

  bride: {
    name: "Faiza",
    parents: "Mrs. & Mr. Mansoor Javed",
  },

  event: {
    title: "Rasm-e-Haldi",
    // Countdown + calendar use this. Keep the +05:30 (IST) offset.
    // TODO: confirm the time. 08:00 PM is a placeholder.
    isoDate: "2027-01-05T20:00:00+05:30",
    durationHours: 3,
    weekday: "Tuesday",
    dateLine: "January 5, 2027",
    blessing: "Inshallah",
    time: "08:00 PM", // TODO: placeholder time
    timezone: "IST",
  },

  venue: {
    // When the venue is decided, fill in name + address + mapUrl.
    // The "Open in Maps" button stays hidden until mapUrl is set.
    name: "Grand Petals Banquet Hall",
    address: "Opposite Aggersen Bhawan, Lohia Nagar, Ghaziabad",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Grand+Petals+Banquet+Hall+Lohia+Nagar+Ghaziabad",
    pendingText: "Venue details coming soon",
  },

  // TODO: times are placeholders. Edit freely.
  program: [
    { time: "08:00 PM", title: "Guest Arrival", note: "Welcome drinks in the courtyard", icon: "arch" },
    { time: "08:30 PM", title: "Rasm-e-Haldi", note: "Ubtan for the groom, with duas from the elders", icon: "bowl" },
    { time: "09:15 PM", title: "Dholak & Songs", note: "Family songs around the dholak", icon: "dholak" },
    { time: "10:00 PM", title: "Dinner", note: "Dinner with the family", icon: "dish" },
  ],

  dressCode: {
    title: "Shades of Haldi",
    note: "Come dressed in the colours of the morning sun: turmeric, marigold and mehndi green.",
    swatches: [
      { name: "Haldi", hex: "#E7B230" },
      { name: "Marigold", hex: "#E67A1E" },
      { name: "Mehndi", hex: "#6E8F2E" },
    ],
  },

  dua: {
    arabic: "بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    translation: "May Allah bless you, shower His blessings upon you, and unite you both in goodness.",
    reference: "Sunan Abi Dawud 2130 · Book of Marriage",
  },

  hosts: {
    label: "By the grace of Allah, hosted by",
    firms: [],
    name: "Mr. Mohd. Amjad Dasna Gate Gzb",
    phones: ["9311553737"],
  },

  ahead: [
    { title: "Nikkah", weekday: "Thursday", date: "January 7, 2027", time: "08:00 PM" },
    { title: "Walima", weekday: "Sunday", date: "January 10, 2027", time: "08:00 PM" },
  ],

  closing: {
    blessing: "May his new beginning be filled with noor, barakah and joy.",
    signoff: "With love and duas, the family of Mrs. & Mr. Mohd. Amjad",
  },

  share: {
    whatsapp:
      "Assalamu Alaikum! You are warmly invited to the Rasm-e-Haldi of Aawaiz on Tuesday, January 5, 2027 Inshallah, at 08:00 PM. Please join us with your duas. Invitation: https://a-f-invitation.netlify.app/haldi/",
  },

  media: {
    // Wedding nasheed supplied by the family (see CREDITS.md).
    // Set to "" to turn the music off; the button then stays hidden.
    music: "./media/nasheed.mp3",
    volume: 0.55,
  },
};

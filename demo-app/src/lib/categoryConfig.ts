// Per-category copy for demo pages: audience wording, search term, claim tagline, goal chips
// and the "Why a website matters" card phrases.
// Themes/hero copy stay in src/lib/demo/presets/*; this file owns the conversion copy.

export type CategoryConfig = {
  label: string;
  audienceNoun: string;  // "guests", "diners", "members", "patients", "clients"
  searchTerm: string;    // used in "…show up when they search “{searchTerm} in {area}”"; empty -> generic card text
  tagline: string;       // claim-section sub-line
  chips: string[];       // "Something else" is appended automatically by the UI - do not include it
  actionPhrase: string;  // "Visitors can {actionPhrase} in one tap…"
  workNoun: string;      // "…stay focused on {workNoun}."
};

// "other" is also the fallback for unknown or missing categories.
const OTHER: CategoryConfig = {
  label: "business",
  audienceNoun: "customers",
  searchTerm: "",
  tagline: "You already do the hard part: great work and customers who keep coming back. We help the rest of the world find you.",
  chips: ["Get more customers", "Online ordering", "Bookings & appointments", "WhatsApp automation", "A new website"],
  actionPhrase: "contact you, enquire or book",
  workNoun: "your business",
};

const CONFIG: Record<string, CategoryConfig> = {
  cafe: {
    label: "cafe", audienceNoun: "guests", searchTerm: "cafe",
    tagline: "You already do the hard part: great coffee and guests who keep coming back. We help the rest of the world find you.",
    chips: ["Get more customers", "Online ordering", "Table booking", "WhatsApp automation", "A new website"],
    actionPhrase: "see the menu, order or reserve a table",
    workNoun: "your coffee and your guests",
  },
  restaurant: {
    label: "restaurant", audienceNoun: "diners", searchTerm: "restaurant",
    tagline: "You already do the hard part: great food and diners who keep coming back. We help the rest of the world find you.",
    chips: ["Get more diners", "Online ordering", "Table booking", "QR digital menu", "WhatsApp automation", "A new website"],
    actionPhrase: "see the menu, book a table or order",
    workNoun: "your kitchen and your diners",
  },
  hotel: {
    label: "hotel", audienceNoun: "guests", searchTerm: "hotel",
    tagline: "You already do the hard part: a great stay and guests who recommend you. We help more travellers find you directly.",
    chips: ["Get more direct bookings", "Online room booking", "Rooms & photo gallery", "WhatsApp enquiry automation", "Fewer OTA commissions", "A new website"],
    actionPhrase: "check rooms, enquire or book directly",
    workNoun: "your guests",
  },
  salon: {
    label: "salon", audienceNoun: "clients", searchTerm: "salon",
    tagline: "You already do the hard part: great work and clients who keep coming back. We help new clients find you and book easily.",
    chips: ["Get more bookings", "Online appointments", "WhatsApp reminders", "Services & price list", "Offers & memberships", "A new website"],
    actionPhrase: "see services and book an appointment",
    workNoun: "your clients",
  },
  spa: {
    label: "spa", audienceNoun: "guests", searchTerm: "spa",
    tagline: "You already do the hard part: calm, quality treatments and guests who return. We help more people discover you and book easily.",
    chips: ["Get more bookings", "Online appointments", "Packages & gift vouchers", "WhatsApp automation", "A new website"],
    actionPhrase: "see treatments and book a session",
    workNoun: "your guests",
  },
  club: {
    label: "club", audienceNoun: "guests", searchTerm: "club",
    tagline: "You already do the hard part: great nights and a crowd that keeps coming back. We help more people find you and book.",
    chips: ["Get more guests", "Table & guest-list booking", "Event & party promotion", "Ticket sales", "WhatsApp automation", "A new website"],
    actionPhrase: "see events and book a table or guest list",
    workNoun: "the night",
  },
  gym: {
    label: "gym", audienceNoun: "members", searchTerm: "gym",
    tagline: "You already do the hard part: coaching and members who keep showing up. We help more people find you and join.",
    chips: ["Get more members", "Free trial sign-ups", "Online membership plans", "Renewal reminders", "WhatsApp follow-ups", "A new website"],
    actionPhrase: "see plans and start a free trial",
    workNoun: "your members",
  },
  // Appointments, information and reminders only - never health outcomes or medical claims.
  clinic: {
    label: "clinic", audienceNoun: "patients", searchTerm: "clinic",
    tagline: "You already do the hard part: caring for your patients. We help more people find you and book appointments easily.",
    chips: ["Get more patients", "Online appointments", "Appointment reminders", "Doctors & services page", "WhatsApp automation", "A new website"],
    actionPhrase: "see doctors and services and book an appointment",
    workNoun: "your patients",
  },
  other: OTHER,
};

export function getCategoryConfig(category?: string): CategoryConfig {
  const key = (category ?? "").trim().toLowerCase();
  return CONFIG[key] ?? OTHER;
}

export const ALL_CATEGORY_CONFIGS: Record<string, CategoryConfig> = CONFIG;

/** Builds the three "Why a website matters" card texts from real lead data only. */
export function whyCardCopy(config: CategoryConfig, business: { name: string; area?: string; city?: string }) {
  const area = business.area || business.city || "the area";
  return {
    found: config.searchTerm
      ? `Right now people only find ${business.name} if they already know the name or open the map. Your own website gives you a real chance to show up when they search “${config.searchTerm} in ${area}”.`
      : `Right now people only find ${business.name} if they already know the name or open the map. Your own website gives them a clear place to learn about you and get in touch.`,
    easy: `Visitors can ${config.actionPhrase} in one tap, with Call, WhatsApp and Directions always within reach.`,
    works: `Let your website and WhatsApp handle the repeat questions, bookings and reminders, so you can stay focused on ${config.workNoun}.`,
  };
}

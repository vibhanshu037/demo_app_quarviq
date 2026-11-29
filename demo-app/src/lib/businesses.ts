export const CATEGORIES = ["hotel", "restaurant", "cafe", "salon", "spa", "club", "gym", "clinic", "other"] as const;
export type Category = (typeof CATEGORIES)[number];
export const STATUSES = ["new", "contacted", "followup_1", "followup_2", "followup_3", "replied", "interested", "requirement_gathering", "contract_shared", "converted", "rejected", "delivered", "not_interested", "opted_out"] as const;
export type LeadStatus = (typeof STATUSES)[number];
export const STATUS_LABELS: Record<LeadStatus, string> = { new: "New", contacted: "Contacted", followup_1: "Follow-up 1", followup_2: "Follow-up 2", followup_3: "Follow-up 3", replied: "Replied", interested: "Interested", requirement_gathering: "Requirement gathering", contract_shared: "Contract shared", converted: "Converted", rejected: "Rejected", delivered: "Delivered", not_interested: "Not interested", opted_out: "Opted out" };
export const PIPELINE_STATUSES: LeadStatus[] = ["contacted", "requirement_gathering", "contract_shared", "converted", "rejected", "delivered"];

export type Business = {
  key: string;
  placeId: string;
  name: string;
  category: Category;
  googleTypes: string[];
  location: { type: "Point"; coordinates: [number, number] };
  address: string;
  area?: string;
  city: string;
  pincode?: string;
  state?: string;
  country?: string;
  phone?: string;
  phoneE164?: string;
  email?: string;
  rating?: number;
  userRatingCount?: number;
  description?: string;
  hours?: string[];
  photos: { name: string; widthPx?: number; heightPx?: number; attribution?: string }[];
  googleMapsUri: string;
  hasWebsite: false;
  createdAt?: string;
  lastSyncedAt?: string;
  status: LeadStatus;
  flags: { followUp: boolean; replied: boolean; converted: boolean; noPhone: boolean };
  demoViews: { count: number; firstViewedAt?: string; lastViewedAt?: string };
  lastAction?: { buttonId: string; at: string };
  messages?: { direction?: string; kind?: string; buttonId?: string; stage?: string; body?: string; at?: string }[];
  nextFollowUpAt?: string;
  followUpCount?: number;
  outreachStatus: "Not contacted" | "Contacted";
  image: string;
  heroImage?: string;
  color: string;
};

const imageByCategory: Record<Category, string> = {
  restaurant: "/demo/fallbacks/restaurant.webp",
  cafe: "/demo/fallbacks/cafe.webp",
  hotel: "/demo/fallbacks/hotel.webp",
  salon: "/demo/fallbacks/salon.webp",
  spa: "/demo/fallbacks/spa.webp",
  club: "/demo/fallbacks/club.webp",
  gym: "/demo/fallbacks/gym.webp",
  clinic: "/demo/fallbacks/clinic.webp",
  other: "/demo/fallbacks/other.webp",
};

export const demoBusinesses: Business[] = [
  ["SP7K2M9Q4A", "Spice Route Kitchen", "restaurant", "Koramangala, Bengaluru", "+91 98765 43210", 4.7, 328, "Modern Indian plates, warm hospitality, and a menu made for memorable evenings."],
  ["BL8R4T1N6C", "The Bloom Room", "salon", "Indiranagar, Bengaluru", "+91 99887 66554", 4.9, 184, "A calm, considered beauty studio for cuts, colour, and a little everyday luxury."],
  ["AM2H6V8X3D", "Amber House Hotel", "hotel", "Whitefield, Bengaluru", "+91 90123 45678", 4.5, 96, "A quiet boutique stay with thoughtful rooms, generous breakfasts, and local character."],
  ["GR5P9L3C7E", "Greenhouse Social", "cafe", "HSR Layout, Bengaluru", "+91 91234 56789", 4.6, 211, "Plant-forward comfort food, bright cocktails, and a neighbourhood table for everyone."],
  ["CL7M4Q9R2F", "The Meridian Club", "club", "MG Road, Bengaluru", "+91 97654 32109", 4.4, 142, "Late-night music, considered cocktails, and a room built for memorable nights."],
  ["SP3D8K6M5G", "Aqua Calm Spa", "spa", "Jayanagar, Bengaluru", "+91 93456 78901", 4.8, 118, "Restorative rituals and quiet care in the middle of the city."],
  ["GY6N2P8R4H", "Northstar Fitness", "gym", "Marathahalli, Bengaluru", "+91 94567 89012", 4.6, 207, "Coaching, community, and a clear path to feeling stronger every week."],
  ["CL4V7B2Q9J", "Sanjeevani Clinic", "clinic", "Rajajinagar, Bengaluru", "+91 95678 90123", 4.7, 86, "Approachable neighbourhood healthcare with time for every question."],
  ["OT8X3C6L2K", "The Workroom", "other", "Ulsoor, Bengaluru", "+91 96789 01234", 4.5, 64, "A flexible local space for focused work, thoughtful meetings, and good coffee."],
].map(([key, name, category, location, phone, rating, userRatingCount, description]) => {
  const typedCategory = category as Category;
  return {
    key: key as string, placeId: `demo-${key}`, name: name as string, category: typedCategory,
    googleTypes: [typedCategory], location: { type: "Point", coordinates: [77.5946, 12.9716] },
    address: location as string, city: "Bengaluru", phone: phone as string, phoneE164: phone as string,
    rating: rating as number, userRatingCount: userRatingCount as number, description: description as string,
    hours: ["Monday: 9:00 AM – 11:00 PM", "Tuesday: 9:00 AM – 11:00 PM"], photos: [],
    googleMapsUri: "https://maps.google.com/?q=Bengaluru", hasWebsite: false as const, status: "new" as LeadStatus,
    flags: { followUp: false, replied: false, converted: false, noPhone: false }, demoViews: { count: 0 },
    outreachStatus: "Not contacted" as const, image: imageByCategory[typedCategory], color: "#d7e5dc",
  };
});

export function getBusiness(key: string) { return demoBusinesses.find((business) => business.key === key); }
export function getBusinessUrl(business: Pick<Business, "category" | "key">) { return `/${business.category}/${business.key}`; }

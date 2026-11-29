// Single source of truth for brand identity. Rename the studio here only.
export const BRAND = {
  name: "Quarviq",
  fullName: "Quarviq Studio",
  tagline: "AI-powered websites & automation for local businesses",
  // Placeholders - live values come from /api/config (AGENCY_* env vars).
  phone: "+91 90000 00000",
  email: "hello@quarviq.studio",
};

export type ServiceKey = "ai" | "web" | "android" | "ios" | "seo" | "automation";

export const SERVICES: { key: ServiceKey; title: string; body: string }[] = [
  { key: "ai", title: "AI Automation", body: "WhatsApp bots, smart lead capture, and AI assistants that answer customers 24/7 - so no enquiry is ever missed." },
  { key: "web", title: "Web App Development", body: "Fast, modern websites and web apps - from a polished business page to full booking and billing platforms." },
  { key: "android", title: "Android Development", body: "Native-quality Android apps that put your business in your customers' pockets, with play-store launch handled." },
  { key: "ios", title: "iOS Development", body: "iPhone and iPad apps with the detail Apple users expect, shipped to the App Store end to end." },
  { key: "seo", title: "SEO & Local Search", body: "Get found first on Google. Local SEO, Google Business tuning, and speed work that turns searches into walk-ins." },
  { key: "automation", title: "Business Automation", body: "Bookings, reminders, invoices and follow-ups running by themselves - your staff does less, your business does more." },
];

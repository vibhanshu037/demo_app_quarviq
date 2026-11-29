import Link from "next/link";
import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

const GRIEVANCE_NAME = "Vibhanshu Vaibhav";
const GRIEVANCE_TEL = "+918452994176";
const GRIEVANCE_DISPLAY = "+91 8452994176";

export const metadata: Metadata = {
  title: `Privacy · ${BRAND.fullName}`,
  description: `How ${BRAND.fullName} collects, uses, protects and deletes personal data under India's DPDP Act, 2023 - plus your rights and grievance contact.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="simple-page privacy-page">
      <h1>How {BRAND.fullName} handles personal data.</h1>
      <p>
        This notice describes how we collect, use and protect personal data under India&apos;s Digital Personal Data Protection
        Act, 2023 and the DPDP Rules, 2025. Last updated: November 2026.
      </p>

      <h2>What we collect and why</h2>
      <ul className="privacy-list">
        <li><b>Business contact details from Google Places</b> (name, address, phone, ratings, photos) - to find local businesses that have no website and offer them a sample one. This is information businesses published about themselves; we do not buy or merge it with other datasets.</li>
        <li><b>What you send us</b> - via demo-page callback forms, the contact form on our site, or WhatsApp: your name, phone/email, and your message. Used only to reply about your website enquiry.</li>
        <li><b>Visit records on sample pages</b> - device type, IP address, referrer and page interactions (scrolls, button taps). Used only to tell the studio whether a sample page was useful. No advertising trackers, no third-party analytics, no cookies for tracking.</li>
      </ul>

      <h2>Legal basis</h2>
      <p>We process your data with your consent when you contact us or respond to a sample page, and for the lawful purpose of responding to you. You can withdraw consent any time - see your rights below.</p>

      <h2>How long we keep it</h2>
      <ul className="privacy-list">
        <li>Business records and sample pages: until you ask us to remove them, or until a follow-up window ends.</li>
        <li>Opted-out or not-interested records: purged within 90 days of that status change.</li>
        <li>Sample-page visit records: purged after 180 days. Callback requests: purged after 365 days.</li>
      </ul>

      <h2>Your rights</h2>
      <p>Under the DPDP Act you can ask to <b>access, correct, or erase</b> your data, and <b>withdraw consent</b> any time. We respond within 30 days:</p>
      <ul className="privacy-list">
        <li>Remove a sample page featuring your business and its data: <Link href="/removal">Request removal</Link> (verified; deleted within a week of the request).</li>
        <li>Stop all future messages: reply STOP or UNSUBSCRIBE to any WhatsApp message.</li>
        <li>Anything else (access, correction, complaints): call or WhatsApp our grievance contact, {GRIEVANCE_NAME}, on <a href={`tel:${GRIEVANCE_TEL}`}>{GRIEVANCE_DISPLAY}</a>.</li>
      </ul>

      <h2>Security</h2>
      <p>Data is stored in an access-controlled cloud database (which may be hosted outside India; no country currently restricts such transfers under the DPDP Act). Personal data you submit through our forms is encrypted in storage. Our applications require authenticated sessions for all administrative access, encrypt traffic in production (HTTPS), rate-limit public forms, log no credentials, and honor verified erasure across all collections. If a personal-data breach ever affects your data, we will notify you and the Data Protection Board as required by law.</p>

      <h2>Sharing</h2>
      <p>We do not sell or share personal data. We use service providers only to run this software (hosting, database, WhatsApp). Sample pages are hosted by us until removed.</p>

      <p className="simple-footnotes">Questions about this notice: {GRIEVANCE_NAME}, {GRIEVANCE_DISPLAY} (call or WhatsApp).</p>
    </main>
  );
}

import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { RemovalForm } from "./RemovalForm";

const GRIEVANCE_NAME = "Vibhanshu Vaibhav";
const GRIEVANCE_TEL = "+918452994176";
const GRIEVANCE_DISPLAY = "+91 8452994176";

// This compliance page reads request-specific searchParams (?ref, ?phone) and must
// be rendered dynamically per request, not prerendered at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Remove your demo page · ${BRAND.fullName}`,
  description: `Request removal of a ${BRAND.fullName} demo page and permanent deletion of the business data behind it.`,
  alternates: { canonical: "/removal" },
};

export default async function RemovalPage({ searchParams }: { searchParams: Promise<{ ref?: string; phone?: string }> }) {
  const params = await searchParams;
  const initialSlug = (params.ref ?? "").toUpperCase();
  const initialPhone = params.phone ?? "";
  return (
    <main className="simple-page">
      <h1>Remove your page.</h1>
      <p>
        If your business appears on a sample page made by {BRAND.fullName} and you want it gone, you are in the right place.
        Enter the page reference and the mobile number shown on the page. Once they match, the page and every record tied to
        it - visit records and callback requests included - are deleted <b>permanently</b>.
      </p>
      <p className="removal-help">
        Need help with this form, or want to access or correct your data instead? Call or WhatsApp {GRIEVANCE_NAME} on{" "}
        <a href={`tel:${GRIEVANCE_TEL}`}>{GRIEVANCE_DISPLAY}</a>.
      </p>
      <RemovalForm initialSlug={initialSlug} initialPhone={initialPhone} />
      <p className="simple-footnotes">
        Only want marketing messages to stop? Reply STOP or UNSUBSCRIBE to any WhatsApp message we sent - your page stays up but you hear nothing more from us.
      </p>
    </main>
  );
}

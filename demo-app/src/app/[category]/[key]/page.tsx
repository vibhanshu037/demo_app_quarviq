import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound, permanentRedirect } from "next/navigation";
import { getBusiness } from "@/lib/businesses";
import { getPublicBusinessByKey } from "@/lib/mongodb";
import { presetFor } from "@/lib/demo/presets";
import { getCategoryConfig, whyCardCopy } from "@/lib/categoryConfig";
import { BRAND } from "@/lib/brand";
import { env } from "@/lib/env";
import { getClaimWhatsAppLink, QUARVIQ_PHONE, QUARVIQ_PORTFOLIO_URL } from "@/lib/claim";
import { parseLocality } from "@/lib/shared";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icons";
import { ClaimCard, DemoCtaPopup, GalleryLightbox, StickyCtaBar } from "@/components/demo/DemoInteractions";
import { DemoTracking } from "./ui";

type Props = { params: Promise<{ category: string; key: string }> };

// Route renders per-request (DB access + async params). Static prerendering is
// disabled for this build (no cacheComponents).
async function findBusiness(key: string) {
  return getBusiness(key) ?? await getPublicBusinessByKey(key);
}

const capitalize = (value: string) => `${value.charAt(0).toUpperCase()}${value.slice(1)}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { key } = await params;
  const business = await findBusiness(key);
  if (!business) return { title: "Business demo", robots: { index: false, follow: false } };
  const locality = parseLocality(business.address ?? "");
  const place = locality.area || locality.city || business.city || business.area;
  return {
    title: `${business.name} – ${capitalize(business.category)}${place ? ` in ${place}` : ""}`,
    description: `${business.name}, a ${business.category}${place ? ` in ${place}` : ""}. ${business.address}. Sample website by ${BRAND.fullName}.`,
    robots: { index: false, follow: false },
  };
}

export default async function CategoryDemo({ params }: Props) {
  await connection();
  const { category, key } = await params;
  const business = await findBusiness(key);
  // DPDP: a business that opted out of contact also stops getting a public sample page featuring it.
  if (!business || business.status === "opted_out") notFound();
  const isGenericOtherRoute = category === "business" && business.category === "other";
  if (business.category !== category && !isGenericOtherRoute) permanentRedirect(`/${business.category}/${key}`);

  const preset = presetFor(business.category);
  const config = getCategoryConfig(business.category);
  const locality = parseLocality(business.address ?? "");
  // Show the address-derived locality (segment before the city); if the address has no
  // usable area, fall back to the city. Never show the searched area as the locality.
  const view = {
    ...business,
    area: locality.area || locality.city || business.city || business.area || "",
    city: locality.city || business.city || "",
  };
  const whyCopy = whyCardCopy(config, view);
  const phone = business.phoneE164 ?? business.phone;
  const phoneDigits = phone?.replace(/\D/g, "") ?? "";
  const agencyDigits = env.AGENCY_PHONE.replace(/\D/g, "");
  const claimLink = getClaimWhatsAppLink(business, undefined, agencyDigits);
  const callLink = `tel:${(QUARVIQ_PHONE || env.AGENCY_PHONE).replace(/[^\d+]/g, "")}`;
  const heroImage = business.heroImage || (business.photos?.length ? `/api/photo/${business.key}/0` : preset.image);
  const gallery = (business.photos ?? []).slice(1, 7).map((_, index) => `/api/photo/${business.key}/${index + 1}`);
  const highlights = preset.highlights.filter((highlight) => !highlight.when || highlight.when(view));
  const areaLabel = view.area || view.city || "the area";
  const [longitude, latitude] = business.location?.coordinates ?? [];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.name,
    telephone: phone || undefined,
    address: { "@type": "PostalAddress", streetAddress: business.address },
    ...(longitude && latitude ? { geo: { "@type": "GeoCoordinates", longitude, latitude } } : {}),
    ...(business.rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: business.rating, reviewCount: business.userRatingCount ?? 0 } } : {}),
    ...(business.googleMapsUri ? { hasMap: business.googleMapsUri } : {}),
  };
  const themeVars = {
    "--d-bg": preset.theme.bg, "--d-surface": preset.theme.surface, "--d-ink": preset.theme.ink,
    "--d-muted": preset.theme.muted, "--d-accent": preset.theme.accent, "--d-accent-ink": preset.theme.accentInk,
    "--d-line": preset.theme.line,
  } as CSSProperties;
  const chapters = [
    { n: "1", icon: "spark" as const, title: "Tell us your dream", body: "Want to grow, get found on Google, take orders online, or let your phone handle bookings and replies? Whatever the idea, big or small, tell us. We make ideas real." },
    { n: "2", icon: "web" as const, title: "We listen, then we build", body: `We talk (no jargon), understand your problem and gather what you need. Then we build the website or app that solves it, made around ${business.name}, not a template.` },
    { n: "3", icon: "check" as const, title: "We deliver, and stay with you", body: "We launch it, hand it over and stay available. We'd love to be part of your journey as you grow." },
  ];

  return (
    <main className="demo-page" style={themeVars}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <DemoTracking businessKey={business.key} category={business.category} />
      <div className="demo-progress" aria-hidden="true" />

      <div className="demo-bar">
        <span className="demo-bar-text">Free demo made for <b>{business.name}</b> by {BRAND.fullName}<span className="demo-bar-tail"> · not affiliated with the business</span></span>
        <span className="demo-actions">
          <a className="claim-btn" href={claimLink} target="_blank" rel="noreferrer" data-track="click_claim_whatsapp">Let&apos;s build yours →</a>
        </span>
      </div>

      <section className="demo-hero">
        <span className="demo-hero-img" style={{ backgroundImage: `url(${heroImage})` }} aria-hidden="true" />
        <span className="demo-hero-shade" aria-hidden="true" />
        <nav className="demo-nav">
          <strong>{business.name}</strong>
          <span className="demo-nav-links"><a href="#about">About</a><a href="#details">Details</a><a href="#claim">Build yours</a></span>
        </nav>
        <div className="demo-hero-copy">
          <p className="demo-hero-sub">{preset.heroSub(view)}</p>
          <h1>{preset.heroTitle(view)}</h1>
          <div className="demo-hero-meta">
            {business.rating ? <span className="demo-chip"><Icon name="star" size={14} filled /> {business.rating.toFixed(1)} · {business.userRatingCount ?? 0} reviews</span> : null}
            <span className="demo-chip"><Icon name="pin" size={14} /> {areaLabel}</span>
          </div>
          <div className="demo-hero-actions">
            {phoneDigits && <a className="demo-btn demo-btn-accent" href={`tel:${phone}`} data-track="click_call"><Icon name="phone" size={16} /> Call now</a>}
            {phoneDigits && <a className="demo-btn demo-btn-outline" href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} /> WhatsApp</a>}
            {business.googleMapsUri && <a className="demo-btn demo-btn-outline" href={business.googleMapsUri} target="_blank" rel="noreferrer"><Icon name="pin" size={16} /> Directions</a>}
          </div>
          <p className="demo-hero-hint"><span className="hint-pill">Demo hint</span> 👆 Live buttons: customers reach you in one tap.</p>
        </div>
      </section>

      <section id="about" className="demo-section demo-intro">
        <Reveal>
          <h2>{preset.intro.heading(view)}</h2>
          <p>{business.description || preset.intro.body(view)}</p>
        </Reveal>
      </section>

      <section id="details" className="demo-section demo-highlights">
        {highlights.map((highlight, index) => (
          <Reveal key={highlight.label} delay={index * 70}>
            <article className="demo-card">
              <span className="demo-card-icon"><Icon name={highlight.icon} size={20} /></span>
              <span className="demo-card-label">{highlight.label}</span>
              <strong>{highlight.value(view)}</strong>
              <p>{highlight.note(view)}</p>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="demo-section demo-why">
        <Reveal>
          <h2>
            {business.rating
              ? `${business.rating.toFixed(1)}★ from ${business.userRatingCount ?? 0} ${config.audienceNoun}. Now give them somewhere to land.`
              : "Now give them somewhere to land."}
          </h2>
        </Reveal>
        <div className="demo-highlights why-cards">
          <Reveal>
            <article className="demo-card">
              <span className="demo-card-icon"><Icon name="seo" size={20} /></span>
              <strong>Be found, not just pinned</strong>
              <p>{whyCopy.found}</p>
            </article>
          </Reveal>
          <Reveal delay={70}>
            <article className="demo-card">
              <span className="demo-card-icon"><Icon name="phone" size={20} /></span>
              <strong>Make it easy to say yes</strong>
              <p>{whyCopy.easy}</p>
            </article>
          </Reveal>
          <Reveal delay={140}>
            <article className="demo-card">
              <span className="demo-card-icon"><Icon name="automation" size={20} /></span>
              <strong>Let it work while you work</strong>
              <p>{whyCopy.works}</p>
            </article>
          </Reveal>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="demo-section demo-gallery-section">
          <Reveal><h3 className="demo-h3">From the business · tap to enlarge</h3></Reveal>
          <GalleryLightbox images={gallery} businessName={business.name} />
        </section>
      )}

      <section id="claim" className="demo-section demo-claim">
        <div className="claim-layout">
          <div className="claim-story">
            <Reveal>
              <p className="claim-eyebrow">This is just a sample</p>
              <h2>This is a preview. Your real story starts with a conversation.</h2>
              <p className="claim-sub">{config.tagline}</p>
            </Reveal>
            <ol className="claim-timeline">
              {chapters.map((chapter, index) => (
                <li key={chapter.n}>
                  <Reveal delay={index * 80}>
                    <div className="claim-chapter">
                      <span className="claim-timeline-num" aria-hidden="true">{chapter.n}</span>
                      <div>
                        <h3><Icon name={chapter.icon} size={15} /> {chapter.title}</h3>
                        <p>{chapter.body}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
            <Reveal>
              <p className="claim-closing">The best time to start was yesterday. The next best is a 10-minute chat today.</p>
            </Reveal>
          </div>
          <div className="claim-side">
            <ClaimCard businessName={business.name} businessKey={business.key} category={business.category} chips={config.chips} fallbackDigits={agencyDigits} callLink={callLink} />
          </div>
        </div>
      </section>

      <footer className="demo-footer">
        <div className="demo-footer-business">
          <b>{business.name}</b>
          {business.address && <p className="demo-footer-address">{business.address}</p>}
          {business.phone && <p className="demo-footer-phone">{business.phone}</p>}
          {business.googleMapsUri && <a href={business.googleMapsUri} target="_blank" rel="noreferrer">View on Google Maps ↗</a>}
        </div>
        <div className="demo-footer-brand">
          <p>Demo by <Link href="/">{BRAND.fullName}</Link> · websites, apps &amp; AI automation</p>
          <p className="demo-footer-legal">This sample page records visits (device, IP)</p>
          <p className="demo-footer-legal">
            <Link href="/privacy">Privacy</Link> · <Link href={`/removal?ref=${business.key}&phone=${(business.phone ?? "").replace(/\D/g, "")}`}>Remove this page</Link>
          </p>
        </div>
      </footer>

      <StickyCtaBar claimLink={claimLink} />
      <DemoCtaPopup businessKey={business.key} businessName={business.name} claimLink={claimLink} callLink={callLink} portfolioUrl={QUARVIQ_PORTFOLIO_URL} />
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BRAND, SERVICES } from "@/lib/brand";
import { demoBusinesses } from "@/lib/businesses";
import { Icon, Logo } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";

type AgencyConfig = { agencyName?: string; agencyPhone?: string; agencyEmail?: string };

const PROCESS = [
  { step: "01", title: "Tell us about your business", body: "One WhatsApp message is enough. We ask a few questions and pull your business details from Google Maps." },
  { step: "02", title: "Get your personalized demo", body: "Within 48 hours you receive a live demo website carrying your name, photos, address and map - not a generic mockup." },
  { step: "03", title: "Go live on your domain", body: "Love it? We make it real: your domain, hosting, SEO basics, and automation wired in. You keep approving, we keep building." },
];

const MARQUEE = ["AI Automation", "Web Apps", "Android", "iOS", "SEO", "WhatsApp Bots", "Booking Systems", "Local Search", "Business Automation"];

// FAQ rich-result schema (indexable agency home only). Answers mirror the real
// service copy above - no invented prices or claims.
const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What does Quarviq Studio build?",
      acceptedAnswer: { "@type": "Answer", text: "Websites, web and mobile apps, booking systems and WhatsApp automation for local businesses - built around your real business details, not generic templates." },
    },
    {
      "@type": "Question",
      name: "Why did I receive a free sample website of my business?",
      acceptedAnswer: { "@type": "Answer", text: "We find local businesses without a website and build a personalized sample first, using your public Google Maps details. If you like it, we turn it into a real website on your own domain. If you want it removed, the link is in the footer of every sample and deletion is permanent within a week." },
    },
    {
      "@type": "Question",
      name: "How fast can my website go live?",
      acceptedAnswer: { "@type": "Answer", text: "A personalized demo is ready within about 48 hours of our first conversation. Going live on your own domain - with hosting, SEO basics and automation - typically follows within a few days of approval, depending on scope." },
    },
    {
      "@type": "Question",
      name: "How do I contact Quarviq Studio?",
      acceptedAnswer: { "@type": "Answer", text: "One WhatsApp message is enough - the contact details are on this page and in the footer of every sample site. You talk directly to the founder, Vibhanshu Vaibhav." },
    },
  ],
};

export function AgencyHome() {
  const [config, setConfig] = useState<AgencyConfig>({});
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState("");
  const [consent, setConsent] = useState(false);
  const [adult, setAdult] = useState(false);

  useEffect(() => {
    fetch("/api/config").then((response) => response.ok ? response.json() as Promise<AgencyConfig> : null).then((result) => { if (result) setConfig(result); }).catch((error) => console.error("Loading agency config failed", error));
  }, []);

  const name = config.agencyName || BRAND.fullName;
  const phone = config.agencyPhone || BRAND.phone;
  const email = config.agencyEmail || BRAND.email;
  const waLink = `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${name}, I found you through your demo website and I'd like to know more.`)}`;

  const submitInquiry = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!consent || !adult) return;
    setFormError("");
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const body = { name: values.name ?? "", email: values.email ?? "", message: values.message ?? "", consent, adult, submittedAt: new Date().toISOString() };
    const response = await fetch("/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!response.ok) { setFormError("Please check the form details and try again."); return; }
    setSent(true);
  };

  return (
    <div className="qx">
      <div className="qx-bg" aria-hidden="true"><span className="qx-orb qx-orb-1" /><span className="qx-orb qx-orb-2" /><span className="qx-grid" /></div>

      <header className="qx-nav">
        <a className="qx-brand" href="#top"><Logo size={30} /><b>{name}</b></a>
        <nav className="qx-links">
          <a href="#services">Services</a>
          <a href="#work">Work</a>
          <a href="#process">Process</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="qx-btn qx-btn-solid" href={waLink} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} /> WhatsApp us</a>
      </header>

      <main id="top">
        <section className="qx-hero">
          <p className="qx-hero-eyebrow"><Icon name="spark" size={14} /> Web · Android · iOS · AI automation</p>
          <h1 className="qx-hero-title">The digital engine for <em>local businesses.</em></h1>
          <p className="qx-hero-sub">{name} builds websites, apps and AI automation that make your business easy to find, easy to trust, and hard to ignore - from the first Google search to the first WhatsApp reply.</p>
          <div className="qx-hero-actions">
            <a className="qx-btn qx-btn-solid qx-btn-lg" href={waLink} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> Chat on WhatsApp</a>
            <a className="qx-btn qx-btn-ghost qx-btn-lg" href="#work">See live demos <Icon name="arrow" size={16} /></a>
          </div>
          <ul className="qx-hero-facts">
            <li><Icon name="clock" size={16} /><span><b>48-hour</b> personalized demo</span></li>
            <li><Icon name="check" size={16} /><span><b>9 industry</b> website templates</span></li>
            <li><Icon name="spark" size={16} /><span><b>One studio</b>, design to automation</span></li>
          </ul>
        </section>

        <div className="qx-marquee" aria-hidden="true">
          <div className="qx-marquee-track">
            {[...MARQUEE, ...MARQUEE].map((item, index) => <span key={index}>{item} <i>◆</i></span>)}
          </div>
        </div>

        <section id="services" className="qx-section">
          <Reveal>
            <h2 className="qx-h2">Everything your business needs to <em>run online.</em></h2>
            <p className="qx-lead">Six services, one team. Start with a website, add automation when you are ready - it all fits together.</p>
          </Reveal>
          <div className="qx-services">
            {SERVICES.map((service, index) => (
              <Reveal key={service.key} delay={index * 60}>
                <article className="qx-service">
                  <span className="qx-service-icon"><Icon name={service.key} size={24} /></span>
                  <h3>{service.title}</h3>
                  <p>{service.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="work" className="qx-section">
          <Reveal>
            <h2 className="qx-h2">Real demos, built for <em>real businesses.</em></h2>
            <p className="qx-lead">Each demo below is a live website personalized with a real business&apos;s name, photos, address and map link - the same thing your business gets.</p>
          </Reveal>
          <div className="qx-work">
            {demoBusinesses.slice(0, 3).map((business, index) => (
              <Reveal key={business.key} delay={index * 80}>
                <a className="qx-work-card" href={`/${business.category}/${business.key}`}>
                  <span className="qx-work-img" style={{ backgroundImage: `url(${business.image})` }} />
                  <span className="qx-work-body">
                    <b>{business.name}</b>
                    <small>{business.category} · {business.city}</small>
                    <span className="qx-work-go">View demo <Icon name="arrow" size={14} /></span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="process" className="qx-section">
          <Reveal>
            <h2 className="qx-h2">From hello to live in <em>three steps.</em></h2>
          </Reveal>
          <div className="qx-process">
            {PROCESS.map((item, index) => (
              <Reveal key={item.step} delay={index * 80}>
                <article className="qx-step">
                  <b className="qx-step-num">{item.step}</b>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="contact" className="qx-section qx-contact">
          <Reveal>
            <div className="qx-contact-card">
              <div className="qx-contact-copy">
                <h2 className="qx-h2">Have a business worth <em>finding?</em></h2>
                <p className="qx-lead">Send one message. We&apos;ll reply with the honest next step - and if it makes sense, your free demo.</p>
                <div className="qx-contact-direct">
                  <a className="qx-btn qx-btn-solid" href={waLink} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} /> WhatsApp</a>
                  <a className="qx-btn qx-btn-ghost" href={`mailto:${email}`}><Icon name="mail" size={16} /> {email}</a>
                  <a className="qx-btn qx-btn-ghost" href={`tel:${phone.replace(/\s/g, "")}`}><Icon name="phone" size={16} /> {phone}</a>
                </div>
              </div>
              <div className="qx-contact-form">
                {sent ? (
                  <p className="qx-form-success"><Icon name="check" size={20} /> Thanks - we&apos;ll be in touch shortly.</p>
                ) : (
                  <form onSubmit={submitInquiry}>
                    <input name="name" required placeholder="Your name" autoComplete="name" />
                    <input name="email" type="email" required placeholder="Email or phone" autoComplete="email" />
                    <textarea name="message" required minLength={10} placeholder="Tell us about your business" />
                    <label className="qx-check">
                      <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                      <span>I have read the <Link href="/privacy">Privacy notice</Link> and consent to being contacted about this enquiry.</span>
                    </label>
                    <label className="qx-check">
                      <input type="checkbox" checked={adult} onChange={(event) => setAdult(event.target.checked)} />
                      <span>I am 18 years or older.</span>
                    </label>
                    {formError && <small className="qx-form-error">{formError}</small>}
                    <button className="qx-btn qx-btn-solid qx-btn-block" type="submit" disabled={!consent || !adult}>Start a conversation <Icon name="arrow" size={16} /></button>
                  </form>
                )}
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="qx-footer">
        <span className="qx-brand"><Logo size={22} /><b>{name}</b></span>
        <nav className="qx-footer-links"><Link href="/privacy">Privacy</Link><Link href="/removal">Remove my data</Link></nav>
        <p className="qx-footer-bio">Founded and led by Vibhanshu Vaibhav - one studio, and you talk directly to the person building your product.</p>
        <p>Websites, apps and automation for businesses with something to say.</p>
      </footer>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}

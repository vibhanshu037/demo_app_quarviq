"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { getClaimWhatsAppLink, NAME_PATTERN, PHONE_PATTERN, sanitizeNameInput, sanitizePhoneInput, validIndianMobile } from "@/lib/claim";

// Closed by: X button, Esc/back (native), or click outside (closedby=any where supported).
const lightDismiss = { closedby: "any" } as Record<string, string>;

/**
 * Shown 2 seconds after the visitor reaches the end of the page, once per session per lead.
 */
export function DemoCtaPopup({ businessKey, businessName, claimLink, callLink, portfolioUrl }: {
  businessKey: string;
  businessName: string;
  claimLink: string;
  callLink: string;
  portfolioUrl?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Closing a native dialog returns focus to the element focused before showModal
  // (usually <body>), which scrolls the page to the top. Remember where the reader
  // was and restore it on close so they stay in place.
  const scrollBeforeOpen = useRef(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const shownKey = `qx-demo-cta-shown-${businessKey}`;
    const restoreScroll = () => window.scrollTo({ top: scrollBeforeOpen.current });
    // Closing (or having seen) the popup marks it shown for the session: one time only.
    const onDialogClose = () => {
      try { sessionStorage.setItem(shownKey, String(Date.now())); } catch { /* private mode */ }
      restoreScroll();
    };
    dialog.addEventListener("close", onDialogClose);
    let atEnd = false;
    let lastActivity = Date.now();
    let opened = false;
    let interval: number | undefined;
    const markActive = () => { lastActivity = Date.now(); };
    const onScroll = () => {
      atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 120;
      markActive();
    };
    let cancelled = false;
    try { if (sessionStorage.getItem(shownKey)) cancelled = true; } catch { /* private mode: allow once */ }
    if (!cancelled) {
      interval = window.setInterval(() => {
        // Shows only when the reader is at the page end AND idle for 30s.
        if (opened || !atEnd || Date.now() - lastActivity < 30_000) return;
        opened = true;
        scrollBeforeOpen.current = window.scrollY;
        dialogRef.current?.showModal();
        try { sessionStorage.setItem(shownKey, String(Date.now())); } catch { /* ignore */ }
        // Native dialogs can yank the scroll position on mobile - pin it back instantly.
        requestAnimationFrame(() => window.scrollTo(0, scrollBeforeOpen.current));
      }, 1000);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("touchstart", markActive, { passive: true });
      window.addEventListener("pointerdown", markActive, { passive: true });
      window.addEventListener("keydown", markActive);
      onScroll();
    }
    return () => {
      dialog.removeEventListener("close", onDialogClose);
      if (interval !== undefined) window.clearInterval(interval);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", markActive);
      window.removeEventListener("pointerdown", markActive);
      window.removeEventListener("keydown", markActive);
    };
  }, [businessKey]);

  return (
    <dialog ref={dialogRef} className="demo-dialog" aria-labelledby="demo-cta-title" {...lightDismiss}>
      <button type="button" className="demo-dialog-close" onClick={() => dialogRef.current?.close()} aria-label="Close">×</button>
      <p className="demo-dialog-kicker">Like what you see?</p>
      <h2 id="demo-cta-title">Let&apos;s build yours.</h2>
      <p className="demo-dialog-body">
        Tell us what {businessName} needs next - a website, bookings, orders or WhatsApp automation.
        A 10-minute chat is enough to start.
      </p>
      <div className="demo-dialog-actions">
        <a className="demo-btn demo-btn-accent" href={claimLink} target="_blank" rel="noreferrer" data-track="click_claim_whatsapp"><Icon name="whatsapp" size={16} /> Let&apos;s build yours →</a>
        <a className="demo-btn demo-btn-outline" href={callLink} data-track="click_call"><Icon name="phone" size={16} /> Call us</a>
      </div>
      {portfolioUrl && <p className="demo-dialog-more"><a href={portfolioUrl} target="_blank" rel="noreferrer">See our other work →</a></p>}
    </dialog>
  );
}

/** Click any gallery photo to view it full-size in a native modal dialog. */
export function GalleryLightbox({ images, businessName }: { images: string[]; businessName: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<string | null>(null);

  const open = (src: string) => { setActive(src); dialogRef.current?.showModal(); };

  return (
    <>
      <div className="demo-gallery">
        {images.map((src, index) => (
          <button type="button" className="demo-gallery-item" key={src + index} onClick={() => open(src)} aria-label={`Enlarge photo ${index + 2} of ${businessName}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- bytes come from our own /api/photo proxy, already sized */}
            <img src={src} alt={`${businessName} photo ${index + 2}`} loading="lazy" />
          </button>
        ))}
      </div>
      <dialog ref={dialogRef} className="demo-dialog demo-lightbox" aria-label={`${businessName} photo`} {...lightDismiss}>
        {/* eslint-disable-next-line @next/next/no-img-element -- bytes come from our own /api/photo proxy, already sized */}
        {active && <img src={active} alt={`${businessName} enlarged photo`} />}
        <button type="button" className="demo-dialog-close" onClick={() => dialogRef.current?.close()} aria-label="Close">×</button>
      </dialog>
    </>
  );
}

/** Mobile-only fixed bottom bar: one green CTA, safe-area aware. */
export function StickyCtaBar({ claimLink }: { claimLink: string }) {
  return (
    <div className="demo-sticky-bar">
      <a className="sticky-cta-primary" href={claimLink} target="_blank" rel="noreferrer" data-track="click_claim_whatsapp">Like it? Let&apos;s build yours →</a>
    </div>
  );
}

/**
 * Right column of the #claim section: goal chips + WhatsApp CTA (message includes the
 * selected chips and the ref code) + compact call-back form (Name + Phone only; the
 * selected chips are sent as the message).
 */
export function ClaimCard({ businessName, businessKey, category, chips, fallbackDigits, callLink }: {
  businessName: string;
  businessKey: string;
  category: string;
  chips: string[];
  fallbackDigits: string;
  callLink: string;
}) {
  const goalChips = [...chips, "Something else"];
  const [goals, setGoals] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [adult, setAdult] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [serverError, setServerError] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  const claimLink = getClaimWhatsAppLink({ name: businessName, key: businessKey, category }, goals, fallbackDigits);
  const toggleGoal = (chip: string) => setGoals((current) => current.includes(chip) ? current.filter((item) => item !== chip) : [...current, chip]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const nextErrors = {
      name: !trimmedName ? "Name is required." : !NAME_PATTERN.test(trimmedName) ? "Name must be 3-30 letters (A-Z, a-z and spaces) only." : undefined,
      phone: !phone ? "Phone number is required." : !PHONE_PATTERN.test(phone) ? "Phone must be exactly 10 digits." : !validIndianMobile(phone) ? "Enter a valid Indian mobile number." : undefined,
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.phone) return;
    if (!consent || !adult) return;
    setState("sending");
    setServerError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: businessKey, businessName, category, name: name.trim(), phone: phone.trim(), message: goals.join(", "), consent, adult, submittedAt: new Date().toISOString() }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not send your request.");
      setState("done");
    } catch (submitError) {
      console.error("Callback request failed", submitError);
      setServerError(submitError instanceof Error ? submitError.message : "Could not send your request.");
      setState("idle");
    }
  };

  return (
    <div className="claim-card-side">
      <h3>What would you like to build?</h3>
      <div className="goal-chips" role="group" aria-label="What would you like to build? Pick all that apply">
        {goalChips.map((chip) => (
          <button type="button" key={chip} className={`goal-chip${goals.includes(chip) ? " goal-chip-on" : ""}`}
            aria-pressed={goals.includes(chip)} data-track="chip_select" data-track-payload={chip} onClick={() => toggleGoal(chip)}>
            {chip}
          </button>
        ))}
      </div>
      <a className="demo-btn demo-btn-accent claim-wide" href={claimLink} target="_blank" rel="noreferrer" data-track="click_claim_whatsapp" data-track-payload={goals.join(", ")}>
        <Icon name="whatsapp" size={16} /> Start the conversation on WhatsApp
      </a>
      <a className="demo-btn demo-btn-outline claim-wide" href={callLink} data-track="click_call"><Icon name="phone" size={16} /> Call us</a>
      <p className="claim-urgency">This sample stays online for a few days. Message us before it goes.</p>

      <div className="claim-divider" />
      {state === "done" ? (
        <p className="claim-form-success"><Icon name="check" size={18} /> Thanks {name.trim().split(" ")[0]}! We&apos;ll message you on WhatsApp within a few hours.</p>
      ) : (
        <form className="claim-form" onSubmit={submit} noValidate>
          <b className="claim-form-title">Prefer a call back?</b>
          <div className="claim-field">
            <input id="claim-name" name="name" type="text" autoComplete="name" required minLength={3} maxLength={30} placeholder=" " enterKeyHint="next"
              value={name} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "claim-name-error" : undefined}
              onChange={(event) => { setName(sanitizeNameInput(event.target.value)); if (errors.name) setErrors((current) => ({ ...current, name: undefined })); }} />
            <label htmlFor="claim-name">Name</label>
            {errors.name && <small className="field-error" id="claim-name-error">{errors.name}</small>}
          </div>
          <div className="claim-field">
            <input id="claim-phone" name="phone" type="tel" autoComplete="tel" inputMode="numeric" required minLength={10} maxLength={10} placeholder=" " enterKeyHint="done"
              value={phone} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "claim-phone-error" : undefined}
              onChange={(event) => { setPhone(sanitizePhoneInput(event.target.value)); if (errors.phone) setErrors((current) => ({ ...current, phone: undefined })); }} />
            <label htmlFor="claim-phone">Phone</label>
            {errors.phone && <small className="field-error" id="claim-phone-error">{errors.phone}</small>}
          </div>
          {serverError && <small className="field-error" role="alert">{serverError}</small>}
          <label className="claim-check">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>I have read the <Link href="/privacy" target="_blank">Privacy notice</Link> and consent to Quarviq Studio contacting me about this sample website.</span>
          </label>
          <label className="claim-check">
            <input type="checkbox" checked={adult} onChange={(event) => setAdult(event.target.checked)} />
            <span>I am 18 years or older.</span>
          </label>
          <button type="submit" className="demo-btn demo-btn-accent claim-wide" disabled={!consent || !adult || state === "sending"}>
            {state === "sending" ? "Sending..." : "Request a call back"}
          </button>
        </form>
      )}
    </div>
  );
}

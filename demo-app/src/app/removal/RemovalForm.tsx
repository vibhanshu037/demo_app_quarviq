"use client";

import { useState } from "react";

export function RemovalForm({ initialSlug, initialPhone }: { initialSlug: string; initialPhone: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [slug, setSlug] = useState(initialSlug);
  const [phone, setPhone] = useState(initialPhone);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/erasure", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, phone }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not process the request.");
      setState("done");
    } catch (submitError) {
      console.error("Removal request failed", submitError);
      setError(submitError instanceof Error ? submitError.message : "Could not process the request.");
      setState("idle");
    }
  };

  if (state === "done") {
    return <p className="simple-success">Request received - we will remove your page and all of its data within a week.</p>;
  }
  return (
    <>
      {initialSlug && (
        <button type="button" className="removal-back-arrow" aria-label="Go back to your demo page" onClick={() => window.history.back()}>←</button>
      )}
      <div className="simple-card">
        <form className="simple-form" onSubmit={submit} aria-labelledby="removal-title">
          <div className="field">
            <label htmlFor="removal-slug">Demo page reference <span aria-hidden="true">*</span></label>
            <input id="removal-slug" name="slug" required maxLength={40} placeholder="e.g. GR5P9L3C7E" autoComplete="off" spellCheck={false} value={slug} onChange={(event) => setSlug(event.target.value.toUpperCase())} />
            <small className="field-help">Already filled in if you came from your page - it is the &quot;ref&quot; in the address bar.</small>
          </div>
          <div className="field">
            <label htmlFor="removal-phone">Mobile number shown on the page <span aria-hidden="true">*</span></label>
            <input id="removal-phone" name="phone" type="tel" required inputMode="tel" autoComplete="tel" maxLength={20} placeholder="10-digit mobile number" value={phone} onChange={(event) => setPhone(event.target.value)} />
            <small className="field-help">We verify the number matches the page so nobody can remove someone else&apos;s listing.</small>
          </div>
          {error && <p className="field-error" role="alert">{error}</p>}
          <button type="submit" className="primary-btn" disabled={state === "sending"}>{state === "sending" ? "Sending request..." : "Request page removal"}</button>
        </form>
      </div>
    </>
  );
}

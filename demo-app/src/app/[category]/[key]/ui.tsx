"use client";

import { useEffect } from "react";

function visitorId() {
  try {
    let id = localStorage.getItem("qx-visitor-id");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("qx-visitor-id", id); }
    return id;
  } catch { return "anonymous"; }
}

function deviceType() {
  const ua = navigator.userAgent;
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|android|iphone/i.test(ua)) return "mobile";
  return "desktop";
}

// Page-session guard so React StrictMode's double effect mount (dev) and client
// remounts never record the same lead's page_view twice.
const trackedKeys = new Set<string>();

/**
 * Records demo-page activity: page_view (on load), scroll_75 (once), and delegated
 * clicks on any [data-track] element, forwarding its optional [data-track-payload]
 * (e.g. the selected goal chips). ?preview=1 marks the studio owner's own visits.
 */
export function DemoTracking({ businessKey, category }: { businessKey: string; category: string }) {
  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).has("preview");
    const send = (event: string, payload = "") => {
      fetch(`/api/track/${businessKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event, payload, category, visitorId: visitorId(), device: deviceType(), referrer: document.referrer, preview }),
        keepalive: true,
      }).catch((error) => console.error("Tracking failed", error));
    };
    // Dedupe only the page_view send; listeners must still register on StrictMode remounts.
    if (!trackedKeys.has(businessKey)) {
      trackedKeys.add(businessKey);
      send("page_view");
    }
    let fired75 = false;
    const onScroll = () => {
      if (fired75) return;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0 && window.scrollY / total >= 0.75) { fired75 = true; send("scroll_75"); }
    };
    const onClick = (event: MouseEvent) => {
      const target = (event.target as Element | null)?.closest?.("[data-track]");
      const name = target?.getAttribute("data-track");
      if (name) send(name, target?.getAttribute("data-track-payload") ?? "");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    return () => { window.removeEventListener("scroll", onScroll); document.removeEventListener("click", onClick, true); };
  }, [businessKey]);
  return null;
}

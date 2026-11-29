import type { ServiceKey } from "@/lib/brand";

// Authored stroke icons - one consistent 1.6 stroke weight, 24px grid.
const PATHS: Record<string, React.ReactNode> = {
  ai: (<><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /><circle cx="12" cy="12" r="3.5" /></>),
  web: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M8 5v5" /></>),
  android: (<><path d="M7 10v7a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-7" /><path d="M7 10a5 5 0 0 1 10 0" /><path d="M8.5 6.5 7 4M15.5 6.5 17 4M10 19v2M14 19v2" /><circle cx="10" cy="8.5" r=".5" /><circle cx="14" cy="8.5" r=".5" /></>),
  ios: (<><rect x="6" y="3" width="12" height="18" rx="2.5" /><path d="M10.5 6h3M12 17.5v.5" /></>),
  seo: (<><path d="M4 19V5M4 19h16" /><path d="M8 15l3.5-4.5 3 2.5L20 7" /><circle cx="20" cy="7" r="1.4" /></>),
  automation: (<><circle cx="12" cy="12" r="3" /><path d="M12 2.8a9.2 9.2 0 0 1 9.2 9.2M12 21.2A9.2 9.2 0 0 1 2.8 12" /><path d="M21.2 12H18M6 12H2.8M12 2.8V6M12 18v3.2" /></>),
  whatsapp: (<><path d="M3.5 20.5 5 16.4A8 8 0 1 1 8 19.3l-4.5 1.2Z" /><path d="M9 9c0 3 3 6 6 6l1.5-1.8-2.2-1.2-1 .8a7.4 7.4 0 0 1-2.5-2.5l.8-1L10.4 7 9 9Z" /></>),
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></>),
  phone: (<path d="M5 4h4l1.5 4.5L8 10.5a13 13 0 0 0 5.5 5.5l2-2.5L20 15v4a1.5 1.5 0 0 1-1.6 1.5C10.5 20 4 13.5 3.5 5.6A1.5 1.5 0 0 1 5 4Z" />),
  pin: (<><path d="M12 21s-7-5.3-7-11a7 7 0 0 1 14 0c0 5.7-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></>),
  star: (<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9L3.5 9.7l5.9-.8L12 3.5Z" />),
  clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  arrow: (<path d="M4 12h15m-6-6 6 6-6 6" />),
  check: (<path d="m4.5 12.5 5 5 10-11" />),
  spark: (<path d="M12 3v6m0 6v6M3 12h6m6 0h6M6.3 6.3l4.2 4.2m3 3 4.2 4.2m0-11.4-4.2 4.2m-3 3-4.2 4.2" />),
};

export function Icon({ name, size = 22, filled = false }: { name: ServiceKey | keyof typeof PATHS; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="29" height="29" rx="8.5" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.6" />
      <path d="M10 21.5V13a6 6 0 0 1 12 0v8.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="m17.5 19 5 4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

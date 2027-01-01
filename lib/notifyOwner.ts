"use client";

export interface VisitorGeo {
  ip?: string;
  city?: string;
  region?: string;
  country?: string;
  postal?: string;
  isp?: string;
  timezone?: string;
  lat?: number;
  lng?: number;
}

export const OWNER_EMAIL = "naveenchinnam982@gmail.com";
export const FORMSUBMIT_URL = `https://formsubmit.co/ajax/${OWNER_EMAIL}`;
const FORMSUBMIT_FORM_URL = `https://formsubmit.co/${OWNER_EMAIL}`;
const GEO_CACHE_KEY = "naveen_portfolio_geo_v1";
const VISIT_SENT_KEY = "naveen_portfolio_visit_sent_v1";

let cachedGeo: VisitorGeo | null = null;
let geoPromise: Promise<VisitorGeo> | null = null;

function readCachedGeoSync(): VisitorGeo {
  if (cachedGeo) return cachedGeo;
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(GEO_CACHE_KEY);
    if (raw) {
      cachedGeo = JSON.parse(raw) as VisitorGeo;
      return cachedGeo;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

/**
 * Fetches approximate IP-based location once per browsing session with a fast timeout
 * so mobile networks never stall email notifications.
 * Note: browsers forbid exact GPS/street location without explicit user permission.
 */
async function getVisitorGeo(timeoutMs = 1800): Promise<VisitorGeo> {
  if (typeof window === "undefined") return {};

  const existing = readCachedGeoSync();
  if (existing.ip || existing.city) return existing;

  if (geoPromise) return geoPromise;

  const controller =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller
    ? window.setTimeout(() => controller.abort(), timeoutMs)
    : null;

  geoPromise = fetch("https://ipwho.is/", {
    cache: "no-store",
    signal: controller?.signal,
  })
    .then(async (res) => {
      if (!res.ok) return {};
      const data = (await res.json()) as {
        success?: boolean;
        ip?: string;
        city?: string;
        region?: string;
        country?: string;
        postal?: string;
        timezone?: { id?: string };
        connection?: { isp?: string; org?: string };
        latitude?: number;
        longitude?: number;
      };
      if (data.success === false) return {};
      const geo: VisitorGeo = {
        ip: data.ip,
        city: data.city,
        region: data.region,
        country: data.country,
        postal: data.postal,
        isp: data.connection?.isp || data.connection?.org,
        timezone: data.timezone?.id,
        lat: data.latitude,
        lng: data.longitude,
      };
      cachedGeo = geo;
      try {
        sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(geo));
      } catch {
        // ignore storage errors
      }
      return geo;
    })
    .catch(() => ({}))
    .finally(() => {
      if (timer !== null) window.clearTimeout(timer);
    });

  return geoPromise;
}

function getFormattedTimes() {
  const now = new Date();
  let istTime = now.toISOString();
  try {
    istTime =
      now.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "medium",
      }) + " IST";
  } catch {
    // fallback already set
  }
  return {
    istTime,
    visitorLocalTime: now.toString(),
  };
}

function buildPayload(eventName: string, details: string | undefined, geo: VisitorGeo) {
  const times = getFormattedTimes();
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  const placeParts = [geo.city, geo.region, geo.country].filter(Boolean);
  const approxPlace =
    placeParts.length > 0
      ? placeParts.join(", ")
      : "Unavailable (lookup pending or blocked)";
  const mapsLink =
    typeof geo.lat === "number" && typeof geo.lng === "number"
      ? `https://maps.google.com/?q=${geo.lat},${geo.lng}`
      : "Not available";

  const ua = navigator.userAgent || "";
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);

  return {
    _subject: `${isLocal ? "[LOCAL TEST] " : ""}Portfolio Alert: ${eventName}${geo.city ? ` — ${geo.city}` : ""}`,
    _template: "table",
    _captcha: "false",
    Event: eventName,
    Details: details || "-",
    "Device Type": isMobile ? "Mobile" : "Desktop",
    "Time (IST)": times.istTime,
    "Visitor Local Time": times.visitorLocalTime,
    "Approximate Place (IP)": approxPlace,
    "Postal / PIN (Approx)": geo.postal || "-",
    "ISP / Network": geo.isp || "-",
    "IP Address": geo.ip || "-",
    "Approx Maps Link": mapsLink,
    Timezone:
      geo.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "-",
    "Page URL": window.location.href,
    Referrer: document.referrer || "Direct visit",
    "Screen Size": `${window.innerWidth} × ${window.innerHeight}`,
    "Device / Browser": ua,
  };
}

function dispatchNotification(payload: Record<string, string>) {
  // 1) Try FormSubmit AJAX with keepalive (fast JSON delivery)
  try {
    void fetch(FORMSUBMIT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Fall back to sendBeacon if fetch fails on mobile WebView / backgrounding
      try {
        if (navigator.sendBeacon) {
          const fd = new FormData();
          for (const [k, v] of Object.entries(payload)) {
            fd.append(k, v);
          }
          navigator.sendBeacon(FORMSUBMIT_FORM_URL, fd);
        }
      } catch {
        // silent fail
      }
    });
  } catch {
    // Never interrupt navigation or throw errors into the UI
  }
}

/**
 * Fires synchronously on click using cached geo so mobile browsers never drop
 * alerts when handing off to mailto:, tel:, WhatsApp, GitHub, LinkedIn, or Instagram.
 */
export function notifyPortfolioEvent(
  eventName: string,
  details?: string,
  options?: { waitForGeo?: boolean }
): void {
  if (typeof window === "undefined") return;

  if (options?.waitForGeo) {
    void getVisitorGeo(1800).then((geo) => {
      dispatchNotification(buildPayload(eventName, details, geo));
    });
    return;
  }

  // Click path: read cached geo synchronously & fire immediately before tab handoff!
  const geo = readCachedGeoSync();
  dispatchNotification(buildPayload(eventName, details, geo));

  // Warm geo cache for any subsequent clicks in case first load hadn't finished yet
  if (!geo.ip) {
    void getVisitorGeo(1800);
  }
}

/**
 * Fires once per browsing session when someone opens the portfolio.
 */
export function notifyPortfolioVisitOnce(): void {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(VISIT_SENT_KEY)) {
      // Still warm geo cache in case cached item expired
      void getVisitorGeo(1800);
      return;
    }
    sessionStorage.setItem(VISIT_SENT_KEY, "1");
  } catch {
    // proceed even if sessionStorage is unavailable
  }
  notifyPortfolioEvent("Portfolio Opened", "Visitor loaded the portfolio page", {
    waitForGeo: true,
  });
}

/**
 * Submits a direct contact message from the in-page form (works on mobile even
 * when no Mail app is configured for mailto: links).
 */
export async function sendQuickMessage(input: {
  name: string;
  contact: string;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (typeof window === "undefined") {
    return { ok: false, error: "Unavailable in server context." };
  }

  try {
    const geo = await getVisitorGeo(1500);
    const times = getFormattedTimes();
    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const placeParts = [geo.city, geo.region, geo.country].filter(Boolean);
    const approxPlace =
      placeParts.length > 0 ? placeParts.join(", ") : "Unavailable";
    const ua = navigator.userAgent || "";
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);

    const payload = {
      _subject: `${isLocal ? "[LOCAL TEST] " : ""}New Portfolio Message from ${input.name}`,
      _template: "table",
      _captcha: "false",
      _replyto: input.contact.includes("@") ? input.contact : "",
      Sender: input.name,
      "Reply Email / Phone": input.contact,
      Message: input.message,
      "Device Type": isMobile ? "Mobile" : "Desktop",
      "Time (IST)": times.istTime,
      "Approximate Place (IP)": approxPlace,
      "IP Address": geo.ip || "-",
      "Page URL": window.location.href,
    };

    const res = await fetch(FORMSUBMIT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return {
        ok: false,
        error: "Could not send right now. Please tap Copy Email or Open Gmail.",
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Network blocked or offline. Please tap Copy Email or Open Gmail.",
    };
  }
}

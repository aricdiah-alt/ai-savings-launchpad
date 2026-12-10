import { supabase } from "@/integrations/supabase/client";

export type TrackedEventName = "page_view" | "view_content" | "lead";
export type CtaLocation = "hero" | "middle" | "footer";

type Attribution = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  fbclid: string | null;
  referrer: string | null;
};

const ATTRIBUTION_KEY = "ai_masterclass_attribution";
const VISITOR_KEY = "ai_masterclass_visitor_id";
const PARAMETER_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid"] as const;

function clean(value: string | null, maxLength = 255) {
  return value?.slice(0, maxLength) || null;
}

export function getVisitorId() {
  const existing = window.localStorage.getItem(VISITOR_KEY);
  if (existing && /^[a-f0-9-]{36}$/.test(existing)) return existing;
  const visitorId = window.crypto.randomUUID();
  window.localStorage.setItem(VISITOR_KEY, visitorId);
  return visitorId;
}

export function getAttribution(): Attribution {
  const params = new URLSearchParams(window.location.search);
  let stored: Partial<Attribution> = {};
  try {
    stored = JSON.parse(window.localStorage.getItem(ATTRIBUTION_KEY) || "{}") as Partial<Attribution>;
  } catch {
    stored = {};
  }

  const hasNewAttribution = PARAMETER_KEYS.some((key) => params.has(key));
  const attribution: Attribution = {
    utm_source: clean(hasNewAttribution ? params.get("utm_source") : stored.utm_source || null),
    utm_medium: clean(hasNewAttribution ? params.get("utm_medium") : stored.utm_medium || null),
    utm_campaign: clean(hasNewAttribution ? params.get("utm_campaign") : stored.utm_campaign || null),
    utm_content: clean(hasNewAttribution ? params.get("utm_content") : stored.utm_content || null),
    fbclid: clean(hasNewAttribution ? params.get("fbclid") : stored.fbclid || null),
    referrer: clean(
      hasNewAttribution ? window.document.referrer : stored.referrer || window.document.referrer,
      500,
    ),
  };
  window.localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(attribution));
  return attribution;
}

function getDeviceType() {
  const userAgent = window.navigator.userAgent.toLowerCase();
  if (/ipad|tablet|kindle|silk/.test(userAgent)) return "tablet";
  if (/mobile|iphone|ipod|android/.test(userAgent)) return "mobile";
  return "desktop";
}

function getBrowser() {
  const userAgent = window.navigator.userAgent;
  if (/edg\//i.test(userAgent)) return "Edge";
  if (/opr\//i.test(userAgent)) return "Opera";
  if (/chrome|crios/i.test(userAgent)) return "Chrome";
  if (/safari/i.test(userAgent)) return "Safari";
  if (/firefox|fxios/i.test(userAgent)) return "Firefox";
  return "Other";
}

export async function recordTrackingEvent(eventName: TrackedEventName, eventLocation?: CtaLocation) {
  const attribution = getAttribution();
  if (!supabase) return;
  await supabase.rpc("record_tracking_event", {
    p_visitor_id: getVisitorId(),
    p_event_name: eventName,
    ...(eventLocation ? { p_event_location: eventLocation } : {}),
    p_device_type: getDeviceType(),
    p_browser: getBrowser(),
    ...(attribution.referrer ? { p_referrer: attribution.referrer } : {}),
    ...(attribution.utm_source ? { p_utm_source: attribution.utm_source } : {}),
    ...(attribution.utm_medium ? { p_utm_medium: attribution.utm_medium } : {}),
    ...(attribution.utm_campaign ? { p_utm_campaign: attribution.utm_campaign } : {}),
    ...(attribution.utm_content ? { p_utm_content: attribution.utm_content } : {}),
    ...(attribution.fbclid ? { p_fbclid: attribution.fbclid } : {}),
    p_event_metadata: {
      page_path: window.location.pathname,
      campaign_parameters_preserved: true,
    },
  }).then(({ error }) => {
    if (error && import.meta.env.DEV) console.warn("Analytics event was not stored:", error.message);
  });
}

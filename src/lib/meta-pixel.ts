import type { RuntimeConfig } from "@/lib/default-content";

declare global {
  interface Window {
    fbq?: MetaPixelCommand;
    _fbq?: MetaPixelCommand;
  }
}

export type MetaPixelCommand = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  loaded?: boolean;
  version?: string;
  push?: (...args: unknown[]) => void;
};

const initializedPixels = new Set<string>();
const pageViews = new Set<string>();
const viewedContent = new Set<string>();

export function pixelIdIsValid(pixelId: string) {
  return /^\d{5,25}$/.test(pixelId.trim());
}

export function canLoadPixel(config: Pick<RuntimeConfig, "pixel_enabled" | "pixel_id" | "consent_mode">) {
  if (!config.pixel_enabled || !config.pixel_id || !pixelIdIsValid(config.pixel_id)) return false;
  if (config.consent_mode !== "required") return true;
  return window.localStorage.getItem("ai_masterclass_meta_consent") === "accepted";
}

export function initializePixel(config: Pick<RuntimeConfig, "pixel_enabled" | "pixel_id" | "consent_mode">) {
  const pixelId = config.pixel_id?.trim();
  if (!pixelId || !canLoadPixel(config)) return false;
  if (initializedPixels.has(pixelId)) return true;

  if (!window.fbq) {
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    }) as MetaPixelCommand;
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.push = fbq;
    window.fbq = fbq;
    window._fbq = fbq;
  }

  if (!document.getElementById("meta-pixel-script")) {
    const script = document.createElement("script");
    script.id = "meta-pixel-script";
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    const firstScript = document.getElementsByTagName("script")[0];
    if (firstScript?.parentNode) firstScript.parentNode.insertBefore(script, firstScript);
    else document.head.appendChild(script);
  }

  window.fbq?.("init", pixelId);
  initializedPixels.add(pixelId);
  return true;
}

export function trackPageView(config: RuntimeConfig) {
  const pixelId = config.pixel_id;
  if (!pixelId || pageViews.has(pixelId) || !initializePixel(config)) return;
  window.fbq?.("track", "PageView");
  pageViews.add(pixelId);
}

export function trackViewContent(config: RuntimeConfig, contentName: string) {
  const pixelId = config.pixel_id;
  if (!pixelId || viewedContent.has(pixelId) || !initializePixel(config)) return;
  window.fbq?.("track", "ViewContent", {
    content_name: contentName,
    content_category: "Digital training",
    content_type: "product",
  });
  viewedContent.add(pixelId);
}

export function trackLead(config: RuntimeConfig, location: string) {
  if (!initializePixel(config)) return;
  window.fbq?.("track", "Lead", {
    content_name: "WhatsApp community join intent",
    content_category: location,
  });
}

export const WHATSAPP_URL = "https://chat.whatsapp.com/GMsloN3PWCEAa6oHpP7MRx?s=cl&p=a&iam=2";

export type BenefitContent = {
  title: string;
  description: string;
};

export const SECTION_KEYS = [
  "header",
  "hero",
  "logos",
  "countdown",
  "benefits",
  "bonuses",
  "final",
  "footer",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
export type LogoContent = { id: string; name: string; src: string };

export type LandingContent = {
  badge: string;
  headline_start: string;
  headline_highlight: string;
  headline_end: string;
  supporting_text: string;
  cta_text: string;
  cta_url: string;
  benefits_heading: string;
  benefits: BenefitContent[];
  bonuses_heading: string;
  bonuses: string[];
  final_heading: string;
  final_text: string;
  countdown_minutes: number;
  show_countdown: boolean;
  show_hero: boolean;
  show_logos: boolean;
  show_header: boolean;
  show_benefits: boolean;
  show_bonuses: boolean;
  show_final: boolean;
  show_footer: boolean;
  section_order: SectionKey[];
  brand_name: string;
  header_cta: string;
  hero_reassurance: string;
  hero_points: string[];
  featured_badge: string;
  featured_brand: string;
  featured_title: string;
  featured_label: string;
  featured_description: string;
  featured_note: string;
  show_featured: boolean;
  logos_heading: string;
  logos: LogoContent[];
  countdown_badge: string;
  countdown_heading: string;
  countdown_text: string;
  countdown_expired: string;
  benefits_badge: string;
  benefits_text: string;
  bonuses_badge: string;
  bonuses_text: string;
  final_note: string;
  footer_name: string;
  footer_text: string;
  media: Record<string, string>;
  use_campaign_price: boolean;
  theme: "original" | "ocean" | "rose";
};

export const DEFAULT_CONTENT: LandingContent = {
  badge: "DIGITAL SKILLS & AI SUBSCRIPTION MASTERCLASS",
  headline_start: "HOW TO BUY CHATGPT PLUS",
  headline_highlight: "AS CHEAP AS ₦6,000",
  headline_end: "AND OTHER AI SUBSCRIPTIONS CHEAPER.",
  supporting_text:
    "Discover how to access affordable AI subscriptions, learn practical ways to get started, and discover how you can turn AI subscription reselling into an additional business opportunity.",
  cta_text: "JOIN THE WHATSAPP GROUP NOW",
  cta_url: WHATSAPP_URL,
  benefits_heading: "WHAT YOU WILL GET",
  benefits: [
    {
      title: "PRACTICAL VIDEO TRAINING",
      description:
        "Step-by-step practical video lessons showing you how to access and use affordable AI subscriptions.",
    },
    {
      title: "24/7 SUPPORT GROUP",
      description:
        "Join a community where you can ask questions, get assistance and learn alongside other members.",
    },
    {
      title: "LEARN HOW TO EARN RESELLING THESE SUBSCRIPTIONS",
      description:
        "Discover how you can start offering AI subscriptions to customers and build an additional income opportunity.",
    },
  ],
  bonuses_heading: "EXCLUSIVE BONUSES",
  bonuses: [
    "WEB DESIGN MASTERCLASS WITH AI",
    "FACEBOOK ADS MASTERCLASS",
    "HOW TO LAND CLIENTS MASTERCLASS",
  ],
  final_heading: "READY TO START ACCESSING AI TOOLS FOR LESS?",
  final_text:
    "Join our WhatsApp community today and learn how to access affordable AI subscriptions and explore opportunities in the AI digital economy.",
  countdown_minutes: 120,
  show_countdown: true,
  show_hero: true,
  show_logos: true,
  show_header: true,
  show_benefits: true,
  show_bonuses: true,
  show_final: true,
  show_footer: true,
  section_order: [...SECTION_KEYS],
  brand_name: "AI SUBSCRIPTION MASTERCLASS",
  header_cta: "JOIN NOW",
  hero_reassurance: "Practical learning. Supportive community.",
  hero_points: ["Step-by-step lessons", "Beginner friendly", "Reselling insights"],
  featured_badge: "FEATURED TRAINING",
  featured_brand: "OPENAI",
  featured_title: "ChatGPT Plus",
  featured_label: "LEARN HOW TO ACCESS IT",
  featured_description:
    "Clear video guidance, practical support and insights into other affordable AI subscriptions.",
  featured_note: "3 exclusive bonuses included",
  show_featured: true,
  logos_heading: "LEARN YOUR WAY ACROSS POPULAR AI PLATFORMS",
  logos: [
    { id: "ChatGPT", name: "ChatGPT", src: "/logos/chatgpt.svg" },
    { id: "Grok", name: "Grok", src: "/logos/grok.svg" },
    { id: "Muse", name: "Muse", src: "/logos/muse.ico" },
    { id: "Lovable", name: "Lovable", src: "/logos/lovable.png" },
    { id: "HeyGen", name: "HeyGen", src: "/logos/heygen.ico" },
    { id: "Higgsfield", name: "Higgsfield", src: "/logos/higgsfield.ico" },
    { id: "ElevenLabs", name: "ElevenLabs", src: "/logos/elevenlabs.svg" },
  ],
  countdown_badge: "YOUR LEARNING REMINDER",
  countdown_heading: "Make time to start something useful",
  countdown_text: "",
  countdown_expired: "Join the community to get started.",
  benefits_badge: "BUILT FOR PRACTICAL LEARNING",
  benefits_text:
    "Everything is designed to help you learn, ask questions and explore your next opportunity.",
  bonuses_badge: "INCLUDED FOR MEMBERS",
  bonuses_text:
    "Go beyond subscriptions with extra practical skills for building and promoting your digital services.",
  final_note: "Take the first step today",
  footer_name: "AI SUBSCRIPTION MASTERCLASS",
  footer_text:
    "Educational training only. AI platform names and marks belong to their respective owners. Platform pricing and availability may change.",
  media: { featured: "/logos/chatgpt.svg", final: "icon:MessageCircle", cta: "whatsapp" },
  use_campaign_price: true,
  theme: "original",
};

export type RuntimeConfig = {
  pixel_id: string | null;
  pixel_enabled: boolean;
  consent_mode: "automatic" | "required";
  price_display: string;
  cta_url: string;
  countdown_minutes: number;
  campaign_name: string;
  campaign_status: string;
  landing_published: boolean;
  seo_title: string;
  seo_description: string;
};

export const DEFAULT_RUNTIME: RuntimeConfig = {
  pixel_id: null,
  pixel_enabled: false,
  consent_mode: "required",
  price_display: "₦6,000",
  cta_url: WHATSAPP_URL,
  countdown_minutes: 120,
  campaign_name: "AI Subscription Masterclass",
  campaign_status: "active",
  landing_published: true,
  seo_title: "How to Buy ChatGPT Plus Cheaply & Other AI Subscriptions",
  seo_description:
    "Learn how to access affordable AI subscriptions, get practical video training, receive support and explore AI subscription reselling opportunities.",
};

export type LandingPageData = {
  content: LandingContent;
  runtime: RuntimeConfig;
  connected: boolean;
  published: boolean;
};

export const FALLBACK_LANDING_DATA: LandingPageData = {
  content: DEFAULT_CONTENT,
  runtime: DEFAULT_RUNTIME,
  connected: false,
  published: true,
};

export function safeMediaUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  if (/^icon:[A-Za-z0-9]+$/.test(value) || value === "whatsapp") return value;
  if (value.startsWith("/logos/") && !value.includes("..")) return value;
  try {
    return new URL(value).protocol === "https:" ? value : "";
  } catch {
    return "";
  }
}

export function normalizeContent(input: unknown): LandingContent {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ...DEFAULT_CONTENT };
  const value = input as Record<string, unknown>;
  const result: LandingContent = { ...DEFAULT_CONTENT };
  // Only accept known fields with their expected primitive types.
  for (const key of Object.keys(DEFAULT_CONTENT) as (keyof LandingContent)[]) {
    const fallback = DEFAULT_CONTENT[key];
    if (typeof fallback === "string" && typeof value[key] === "string")
      Object.assign(result, { [key]: value[key] });
    if (typeof fallback === "boolean" && typeof value[key] === "boolean")
      Object.assign(result, { [key]: value[key] });
  }
  result.theme =
    value["theme"] === "ocean" || value["theme"] === "rose" ? value["theme"] : "original";
  result.countdown_minutes =
    typeof value["countdown_minutes"] === "number" && Number.isFinite(value["countdown_minutes"])
      ? Math.min(10080, Math.max(1, Math.round(value["countdown_minutes"])))
      : 120;
  const ctaUrl = safeMediaUrl(value["cta_url"]);
  result.cta_url = ctaUrl.startsWith("https://") ? ctaUrl : DEFAULT_CONTENT.cta_url;
  if (Array.isArray(value["benefits"]))
    result.benefits = value["benefits"].flatMap((item: unknown) => {
      if (!item || typeof item !== "object") return [];
      const row = item as Record<string, unknown>;
      return typeof row["title"] === "string" && typeof row["description"] === "string"
        ? [{ title: row["title"], description: row["description"] }]
        : [];
    });
  for (const key of ["bonuses", "hero_points"] as const) {
    if (Array.isArray(value[key]))
      result[key] = value[key].filter((item: unknown): item is string => typeof item === "string");
  }
  if (Array.isArray(value["logos"]))
    result.logos = value["logos"].flatMap((item: unknown, index: number) => {
      if (!item || typeof item !== "object") return [];
      const row = item as Record<string, unknown>;
      return typeof row["name"] === "string"
        ? [{ id: `logo-${index}`, name: row["name"], src: safeMediaUrl(row["src"]) }]
        : [];
    });
  result.media = { ...DEFAULT_CONTENT.media };
  if (value["media"] && typeof value["media"] === "object" && !Array.isArray(value["media"])) {
    for (const [key, media] of Object.entries(value["media"]))
      result.media[key] = safeMediaUrl(media);
  }
  const order = Array.isArray(value["section_order"]) ? value["section_order"] : [];
  result.section_order = [
    ...new Set([
      ...order.filter(
        (key: unknown): key is SectionKey =>
          typeof key === "string" && SECTION_KEYS.some((section) => section === key),
      ),
      ...SECTION_KEYS,
    ]),
  ];
  return result;
}

export function visibleSections(content: LandingContent): SectionKey[] {
  return content.section_order.filter((section) => content[`show_${section}`]);
}

export function normalizeRuntime(input: unknown): RuntimeConfig {
  if (!input || typeof input !== "object") return DEFAULT_RUNTIME;
  const value = input as Partial<RuntimeConfig>;
  return {
    ...DEFAULT_RUNTIME,
    ...value,
    pixel_enabled: Boolean(value.pixel_enabled),
    landing_published: value.landing_published !== false,
    consent_mode: value.consent_mode === "automatic" ? "automatic" : "required",
    countdown_minutes:
      typeof value.countdown_minutes === "number"
        ? Math.min(10080, Math.max(1, value.countdown_minutes))
        : DEFAULT_RUNTIME.countdown_minutes,
  };
}

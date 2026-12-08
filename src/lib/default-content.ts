export const WHATSAPP_URL = "https://chat.whatsapp.com/GMsloN3PWCEAa6oHpP7MRx?s=cl&p=a&iam=2";

export type BenefitContent = {
  title: string;
  description: string;
};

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

export function normalizeContent(input: unknown): LandingContent {
  if (!input || typeof input !== "object") return DEFAULT_CONTENT;
  const value = input as Partial<LandingContent>;
  return {
    ...DEFAULT_CONTENT,
    ...value,
    benefits:
      Array.isArray(value.benefits) && value.benefits.length === 3
        ? value.benefits
        : DEFAULT_CONTENT.benefits,
    bonuses:
      Array.isArray(value.bonuses) && value.bonuses.length > 0
        ? value.bonuses.filter((item): item is string => typeof item === "string")
        : DEFAULT_CONTENT.bonuses,
    countdown_minutes:
      typeof value.countdown_minutes === "number"
        ? Math.min(10080, Math.max(1, value.countdown_minutes))
        : DEFAULT_CONTENT.countdown_minutes,
  };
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

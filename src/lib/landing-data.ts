import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import {
  DEFAULT_CONTENT,
  DEFAULT_RUNTIME,
  FALLBACK_LANDING_DATA,
  normalizeContent,
  normalizeRuntime,
  type LandingPageData,
} from "@/lib/default-content";

export async function getLandingPageData(): Promise<LandingPageData> {
  if (!supabase) return FALLBACK_LANDING_DATA;

  const [contentResult, runtimeResult] = await Promise.all([
    supabase
      .from("landing_page_content")
      .select("content_json, is_published")
      .eq("section_key", "landing")
      .maybeSingle(),
    supabase.rpc("get_public_runtime_config"),
  ]);

  if (contentResult.error || runtimeResult.error) {
    return {
      content: DEFAULT_CONTENT,
      runtime: DEFAULT_RUNTIME,
      connected: false,
      published: true,
    };
  }

  const runtime = normalizeRuntime(runtimeResult.data);
  const content = normalizeContent(contentResult.data?.content_json);
  const published = Boolean(contentResult.data?.is_published) && runtime.landing_published;

  return {
    content: {
      ...content,
      cta_url: runtime.cta_url || content.cta_url,
      countdown_minutes: runtime.countdown_minutes || content.countdown_minutes,
      headline_highlight:
        content.use_campaign_price && runtime.price_display
          ? `AS CHEAP AS ${runtime.price_display}`
          : content.headline_highlight,
    },
    runtime,
    connected: true,
    published,
  };
}

export const landingQueryOptions = queryOptions({
  queryKey: ["public-landing"],
  queryFn: getLandingPageData,
  staleTime: 15_000,
});

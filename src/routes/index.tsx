import { createFileRoute } from "@tanstack/react-router";

import { landingQueryOptions } from "@/lib/landing-data";
import { LandingPage } from "@/components/landing/LandingPage";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(landingQueryOptions),
  head: ({ loaderData }) => {
    const title = loaderData?.runtime.seo_title || "How to Buy ChatGPT Plus Cheaply & Other AI Subscriptions";
    const description = loaderData?.runtime.seo_description ||
      "Learn how to access affordable AI subscriptions, get practical video training, receive support and explore AI subscription reselling opportunities.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: LandingPage,
});

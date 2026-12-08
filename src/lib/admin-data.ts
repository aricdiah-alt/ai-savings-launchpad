import { format, startOfDay, subDays } from "date-fns";

import { requireSupabase } from "@/integrations/supabase/client";

export type VisitorRow = {
  visitor_id: string;
  first_visit_at: string;
  last_visit_at: string;
  device_type: "mobile" | "tablet" | "desktop";
  utm_source: string | null;
  utm_campaign: string | null;
};

export type EventRow = {
  id: string;
  visitor_id: string;
  event_name: "page_view" | "view_content" | "lead";
  event_location: "hero" | "middle" | "footer" | null;
  created_at: string;
};

export type AnalyticsData = {
  visitors: VisitorRow[];
  events: EventRow[];
};

export async function getAnalyticsData(): Promise<AnalyticsData> {
  const supabase = requireSupabase();
  const [visitorsResult, eventsResult] = await Promise.all([
    supabase
      .from("visitors")
      .select("visitor_id, first_visit_at, last_visit_at, device_type, utm_source, utm_campaign")
      .order("first_visit_at", { ascending: false })
      .limit(5000),
    supabase
      .from("tracking_events")
      .select("id, visitor_id, event_name, event_location, created_at")
      .order("created_at", { ascending: false })
      .limit(10000),
  ]);
  if (visitorsResult.error) throw visitorsResult.error;
  if (eventsResult.error) throw eventsResult.error;
  return {
    visitors: (visitorsResult.data || []) as VisitorRow[],
    events: (eventsResult.data || []) as EventRow[],
  };
}

export function countBy(items: string[], emptyLabel = "Direct") {
  const counts = new Map<string, number>();
  items.forEach((item) => counts.set(item || emptyLabel, (counts.get(item || emptyLabel) || 0) + 1));
  return Array.from(counts, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export function getDailySeries(data: AnalyticsData, days = 14) {
  const today = startOfDay(new Date());
  return Array.from({ length: days }, (_, index) => {
    const date = subDays(today, days - index - 1);
    const nextDate = subDays(today, days - index - 2);
    const inDay = (timestamp: string) => {
      const value = new Date(timestamp);
      return value >= date && value < nextDate;
    };
    const visitors = data.visitors.filter((visitor) => inDay(visitor.first_visit_at)).length;
    const leads = data.events.filter((event) => event.event_name === "lead" && inDay(event.created_at)).length;
    return {
      date: format(date, "MMM d"),
      visitors,
      leads,
      pageViews: data.events.filter((event) => event.event_name === "page_view" && inDay(event.created_at)).length,
      conversion: visitors ? Number(((leads / visitors) * 100).toFixed(1)) : 0,
    };
  });
}

export function getConversionRate(data: AnalyticsData) {
  return data.visitors.length ? Number(((data.events.filter((event) => event.event_name === "lead").length / data.visitors.length) * 100).toFixed(1)) : 0;
}

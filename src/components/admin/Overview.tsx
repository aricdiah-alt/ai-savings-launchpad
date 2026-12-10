import { useQuery } from "@tanstack/react-query";
import { BarChart3, CalendarDays, Eye, FileCheck2, MousePointerClick, TrendingUp, Users, Zap } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { getAnalyticsData, getConversionRate, getDailySeries } from "@/lib/admin-data";
import { AdminCard, PageHeading } from "@/components/admin/ui";

export function Overview() {
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-analytics"], queryFn: getAnalyticsData, refetchInterval: 60_000 });
  const visitors = data?.visitors || [];
  const events = data?.events || [];
  const today = new Date().toDateString();
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const stats = [
    { label: "Total visitors", value: visitors.length, icon: Users },
    { label: "WhatsApp CTA clicks", value: events.filter((event) => event.event_name === "lead").length, icon: MousePointerClick },
    { label: "PageViews", value: events.filter((event) => event.event_name === "page_view").length, icon: Eye },
    { label: "ViewContent events", value: events.filter((event) => event.event_name === "view_content").length, icon: FileCheck2 },
    { label: "Lead events", value: events.filter((event) => event.event_name === "lead").length, icon: Zap },
    { label: "CTA conversion rate", value: `${data ? getConversionRate(data) : 0}%`, icon: TrendingUp },
    { label: "Visitors today", value: visitors.filter((visitor) => new Date(visitor.first_visit_at).toDateString() === today).length, icon: CalendarDays },
    { label: "Visitors this week", value: visitors.filter((visitor) => new Date(visitor.first_visit_at).getTime() >= weekAgo).length, icon: BarChart3 },
  ];

  return (
    <div>
      <PageHeading eyebrow="PERFORMANCE AT A GLANCE" title="Overview" description="Live visitor activity and outbound WhatsApp join intent from your landing page." />
      {error && <AdminCard className="mb-5 border-destructive/30"><p className="text-sm text-destructive">{error.message}</p></AdminCard>}
      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {stats.map((stat) => <AdminCard key={stat.label} className="p-4 sm:p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2"><p className="text-[0.65rem] font-bold leading-4 text-muted-foreground sm:text-xs">{stat.label}</p><span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-dark"><stat.icon className="size-4" /></span></div><p className="mt-4 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{isLoading ? "—" : stat.value}</p></AdminCard>)}
      </div>
      <AdminCard className="mt-5">
        <div className="mb-6"><h2 className="text-sm font-extrabold">Visitors and WhatsApp intent</h2><p className="mt-1 text-xs text-muted-foreground">Daily totals for the last 14 days</p></div>
        <div className="h-64 w-full min-w-0 sm:h-72">
          <ResponsiveContainer width="100%" height="100%"><AreaChart data={data ? getDailySeries(data) : []} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}><defs><linearGradient id="visitorFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.28} /><stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" /><XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} /><Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12, fontSize: 12 }} /><Area type="monotone" dataKey="visitors" name="Visitors" stroke="var(--color-chart-1)" strokeWidth={2.5} fill="url(#visitorFill)" /><Area type="monotone" dataKey="leads" name="WhatsApp clicks" stroke="var(--color-chart-3)" strokeWidth={2} fill="transparent" /></AreaChart></ResponsiveContainer>
        </div>
      </AdminCard>
      <p className="mt-4 text-[0.68rem] leading-5 text-muted-foreground">Lead events represent clicks on WhatsApp buttons, not confirmed group membership. Analytics queries are limited to the latest 5,000 visitors and 10,000 events.</p>
    </div>
  );
}

import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  Blocks,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  PenSquare,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { EmptyConnection } from "@/components/admin/ui";
import { Overview } from "@/components/admin/Overview";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { Integrations } from "@/components/admin/Integrations";
import { Analytics } from "@/components/admin/Analytics";
import { CampaignSettings } from "@/components/admin/CampaignSettings";
import { AdminSettings } from "@/components/admin/AdminSettings";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard | AI Subscription Masterclass" },
      {
        name: "description",
        content:
          "Manage the AI Subscription Masterclass landing page, integrations, analytics and campaign settings.",
      },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminDashboard,
});

type AdminSection = "overview" | "editor" | "integrations" | "analytics" | "campaign" | "settings";

const SECTIONS: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "editor", label: "Landing Page Editor", icon: PenSquare },
  { id: "integrations", label: "Integrations", icon: Blocks },
  { id: "analytics", label: "Visitor Analytics", icon: BarChart3 },
  { id: "campaign", label: "Campaign Settings", icon: Megaphone },
  { id: "settings", label: "Admin Settings", icon: ShieldCheck },
];

function AdminDashboard() {
  const navigate = useNavigate();
  const [section, setSection] = useState<AdminSection>("overview");
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    if (!supabase) return;
    setLoggingOut(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error(error.message);
      setLoggingOut(false);
      return;
    }
    await navigate({ to: "/admin/login", search: { error: null }, replace: true });
  };

  return (
    <div className="min-h-screen bg-secondary/55">
      <div className="mx-auto flex w-full max-w-[110rem] flex-col lg:min-h-screen lg:flex-row">
        <aside className="border-b border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-6 lg:py-6">
            <a href="/" className="flex items-center gap-2.5" aria-label="View public landing page">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <GraduationCap className="size-5" />
              </span>
              <span className="text-[0.7rem] font-extrabold leading-tight tracking-tight text-foreground sm:text-xs">
                AI SUBSCRIPTION
                <br />
                <span className="text-primary">MASTERCLASS</span>
              </span>
            </a>
            <span className="rounded-full bg-primary-soft px-3 py-1.5 text-[0.62rem] font-extrabold tracking-wider text-accent-foreground">
              ADMIN
            </span>
          </div>

          <nav
            aria-label="Admin dashboard"
            className="flex gap-1.5 overflow-x-auto px-4 pb-4 sm:px-6 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-4 lg:pb-0"
          >
            {SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                aria-current={section === item.id ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-3.5 text-left text-xs font-extrabold transition-colors",
                  section === item.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <item.icon className="size-4 shrink-0" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden px-4 pb-6 pt-4 lg:block">
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="inline-flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3.5 text-left text-xs font-extrabold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-55"
            >
              <LogOut className="size-4 shrink-0" />
              {loggingOut ? "Signing out…" : "Logout"}
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          {!isSupabaseConfigured ? (
            <EmptyConnection />
          ) : (
            <>
              {section === "overview" && <Overview />}
              {section === "editor" && <ContentEditor />}
              {section === "integrations" && <Integrations />}
              {section === "analytics" && <Analytics />}
              {section === "campaign" && <CampaignSettings />}
              {section === "settings" && <AdminSettings />}
            </>
          )}

          <div className="mt-8 lg:hidden">
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-border bg-card px-4 text-xs font-extrabold text-foreground disabled:cursor-not-allowed disabled:opacity-55"
            >
              <LogOut className="size-4" />
              {loggingOut ? "Signing out…" : "Logout"}
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

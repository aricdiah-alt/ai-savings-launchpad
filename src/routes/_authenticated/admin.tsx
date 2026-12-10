import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import {
  BarChart3,
  ExternalLink,
  FilePenLine,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  PlugZap,
  Settings,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Overview } from "@/components/admin/Overview";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { Integrations } from "@/components/admin/Integrations";
import { Analytics } from "@/components/admin/Analytics";
import { CampaignSettings } from "@/components/admin/CampaignSettings";
import { AdminSettings } from "@/components/admin/AdminSettings";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard | AI Subscription Masterclass" },
      { name: "description", content: "Manage landing content, campaigns, integrations and visitor analytics." },
      { property: "og:title", content: "Admin Dashboard | AI Subscription Masterclass" },
      { property: "og:description", content: "Manage landing content, campaigns, integrations and visitor analytics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Admin Dashboard | AI Subscription Masterclass" },
      { property: "og:description", content: "Manage the AI Subscription Masterclass landing page, integrations, analytics and campaign settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminDashboard,
});

type AdminView = "overview" | "content" | "integrations" | "analytics" | "campaign" | "settings";

const navigation = [
  { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
  { id: "content" as const, label: "Landing Page Editor", icon: FilePenLine },
  { id: "integrations" as const, label: "Integrations", icon: PlugZap },
  { id: "analytics" as const, label: "Visitor Analytics", icon: BarChart3 },
  { id: "campaign" as const, label: "Campaign Settings", icon: Megaphone },
  { id: "settings" as const, label: "Admin Settings", icon: Settings },
];

function AdminDashboard() {
  const [view, setView] = useState<AdminView>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();
  const router = useRouter();
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const changeView = (next: AdminView) => {
    setView(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const logout = async () => {
    if (!supabase) return;
    setSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await router.invalidate();
    await navigate({ to: "/admin/login", search: { error: null }, replace: true });
  };

  const sidebar = (
    <div className="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
      <div className="grid min-h-20 shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-sidebar-border px-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"><GraduationCap className="size-5" /></span>
        <div className="min-w-0"><p className="text-xs font-extrabold leading-4">AI SUBSCRIPTION</p><p className="text-[0.62rem] font-bold text-sidebar-primary">MASTERCLASS ADMIN</p></div>
        <Button variant="ghost" size="icon" onClick={() => setMenuOpen(false)} className="size-11 shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:hidden" aria-label="Close menu"><X className="size-5" /></Button>
      </div>
      <nav className="admin-scrollbar min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-4" aria-label="Admin navigation">
        <p className="mb-3 px-3 text-[0.58rem] font-extrabold tracking-[0.16em] text-sidebar-foreground/45">WORKSPACE</p>
        {navigation.map((item) => <Button variant="ghost" key={item.id} onClick={() => changeView(item.id)} aria-current={view === item.id ? "page" : undefined} className={cn("flex h-auto min-h-11 w-full justify-start gap-3 whitespace-normal rounded-xl px-3 py-3 text-left text-xs font-bold transition-colors", view === item.id ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/65 hover:bg-sidebar-accent/65 hover:text-sidebar-accent-foreground")}><item.icon className={cn("size-4 shrink-0", view === item.id && "text-sidebar-primary")} /><span className="min-w-0">{item.label}</span></Button>)}
      </nav>
      <div className="shrink-0 border-t border-sidebar-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <a href="/" target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-xs font-bold text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"><ExternalLink className="size-4" /> View public page</a>
        <Button variant="ghost" onClick={logout} disabled={signingOut} className="mt-1 flex min-h-11 w-full justify-start gap-3 rounded-xl px-3 text-xs font-bold text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground disabled:opacity-50"><LogOut className="size-4" /> {signingOut ? "Signing out…" : "Logout"}</Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-secondary/35">
      <aside className="fixed inset-y-0 left-0 z-40 hidden h-dvh w-64 lg:block">{sidebar}</aside>
      <div className="min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-background/95 px-4 py-2 backdrop-blur sm:flex sm:justify-between sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild><Button variant="outline" size="icon" className="size-11 shrink-0 lg:hidden" aria-label="Open admin menu"><Menu className="size-5" /></Button></SheetTrigger>
              <SheetContent side="left" aria-describedby={undefined} className="h-dvh w-72 max-w-[90vw] border-sidebar-border bg-sidebar p-0 sm:max-w-72 [&>button]:hidden">
                <SheetTitle className="sr-only">Admin navigation</SheetTitle>
                {sidebar}
              </SheetContent>
            </Sheet>
            <div className="min-w-0"><p className="truncate text-xs font-extrabold text-foreground sm:text-sm">{navigation.find((item) => item.id === view)?.label}</p><p className="hidden text-[0.62rem] text-muted-foreground sm:block">AI Subscription Masterclass</p></div>
          </div>
          <span className="shrink-0 rounded-full bg-primary-soft px-3 py-1.5 text-[0.62rem] font-extrabold text-accent-foreground">ADMIN</span>
        </header>
        <main className="mx-auto w-full min-w-0 max-w-[1500px] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 lg:p-8">
          {view === "overview" && <Overview />}
          {view === "content" && <ContentEditor />}
          {view === "integrations" && <Integrations />}
          {view === "analytics" && <Analytics />}
          {view === "campaign" && <CampaignSettings />}
          {view === "settings" && <AdminSettings />}
        </main>
      </div>
    </div>
  );
}

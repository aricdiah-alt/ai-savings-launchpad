import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { GraduationCap, LockKeyhole, Mail } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AdminButton, AdminInput, Field } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    error: typeof search["error"] === "string" ? search["error"] : null,
  }),
  head: () => ({
    meta: [
      { title: "Administrator Login | AI Subscription Masterclass" },
      { name: "description", content: "Secure administrator access for the AI Subscription Masterclass." },
      { property: "og:title", content: "Administrator Login | AI Subscription Masterclass" },
      { property: "og:description", content: "Secure administrator access for the AI Subscription Masterclass." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const { error: accessError } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    const { data: isAdmin } = user
      ? await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" })
      : { data: false };
    if (!isAdmin) {
      await supabase.auth.signOut();
      toast.error("This account does not have administrator access.");
      setLoading(false);
      return;
    }
    await navigate({ to: "/admin", replace: true });
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-secondary/55 px-4 py-10">
      <div className="w-full max-w-md">
        <a href="/" className="mb-7 flex min-w-0 items-center justify-center gap-3 text-xs sm:text-sm font-extrabold text-foreground"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><GraduationCap className="size-5" /></span>AI SUBSCRIPTION MASTERCLASS</a>
        <section className="rounded-2xl border border-border bg-card p-5 shadow-(--shadow-soft) sm:p-8">
          <div className="mb-7 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary-dark"><LockKeyhole className="size-5" /></span><h1 className="mt-4 text-2xl font-extrabold tracking-tight">Administrator login</h1><p className="mt-2 text-sm text-muted-foreground">Only authorized administrators can continue.</p></div>
          {!isSupabaseConfigured ? (
            <div className="rounded-xl border border-highlight/60 bg-highlight/25 p-4 text-sm leading-6 text-highlight-foreground">Connect your external Supabase project using the environment variables, run the supplied SQL setup, and create an admin user before signing in.</div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5">
              {accessError === "unauthorized" && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-xs font-semibold text-destructive">Your account is signed in but is not an authorized administrator.</p>}
              {accessError === "connection" && <p role="alert" className="rounded-xl bg-highlight/25 p-3 text-xs font-semibold text-highlight-foreground">The external database connection is not configured.</p>}
              <Field label="Email address"><div className="relative"><Mail className="absolute left-3.5 top-3.5 size-4 text-muted-foreground" /><AdminInput type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="pl-10" placeholder="admin@example.com" /></div></Field>
              <Field label="Password"><AdminInput type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" /></Field>
              <AdminButton type="submit" loading={loading} className="w-full">Sign in securely</AdminButton>
            </form>
          )}
          <p className="mt-6 text-center text-[0.68rem] leading-5 text-muted-foreground">There is no public administrator registration. Roles are verified in Supabase on every protected load.</p>
        </section>
      </div>
    </main>
  );
}

import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw redirect({ to: "/admin/login", search: { error: "connection" } });
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw redirect({ to: "/admin/login", search: { error: null } });
    const { data: isAdmin, error } = await supabase.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (error || !isAdmin) throw redirect({ to: "/admin/login", search: { error: "unauthorized" } });
    return { adminUser: user };
  },
  component: Outlet,
});

import { supabase } from "@/integrations/supabase/client";

// Keep app helpers separate from the client that connection setup regenerates.
export const isSupabaseConfigured = Boolean(supabase);

export function requireSupabase() {
  if (!supabase) throw new Error("Connect your external Supabase project before continuing.");
  return supabase;
}
import type { Json } from "@/integrations/supabase/types";

export function readJsonString(value: Json, key: string): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const field = value[key];
  return typeof field === "string" ? field : "";
}
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";

import { requireSupabase } from "@/lib/supabase";
import { readJsonString } from "@/lib/json-value";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminTextarea,
  Field,
  PageHeading,
} from "@/components/admin/ui";

async function getSettings() {
  const supabase = requireSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Your session has expired.");
  const [profileResult, settingsResult] = await Promise.all([
    supabase.from("profiles").select("email, display_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("site_settings")
      .select("setting_key, setting_value")
      .in("setting_key", ["seo_title", "seo_description"]),
  ]);
  if (profileResult.error) throw profileResult.error;
  if (settingsResult.error) throw settingsResult.error;
  return { user, profile: profileResult.data, settings: settingsResult.data || [] };
}

export function AdminSettings() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: getSettings,
  });
  const [displayName, setDisplayName] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingSeo, setSavingSeo] = useState(false);

  useEffect(() => {
    if (!data) return;
    setDisplayName(data.profile?.display_name || "");
    setTitle(
      readJsonString(data.settings.find((setting) => setting.setting_key === "seo_title")?.setting_value ?? null, "value"),
    );
    setDescription(
      readJsonString(data.settings.find((setting) => setting.setting_key === "seo_description")?.setting_value ?? null, "value"),
    );
  }, [data]);

  const saveProfile = async () => {
    if (!data) return;
    setSavingProfile(true);
    const { error: saveError } = await requireSupabase()
      .from("profiles")
      .update({ display_name: displayName.trim(), updated_at: new Date().toISOString() })
      .eq("id", data.user.id);
    setSavingProfile(false);
    if (saveError) {
      toast.error(saveError.message);
      return;
    }
    toast.success("Display name updated.");
    await queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
  };

  const saveSeo = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error("SEO title and description are required.");
      return;
    }
    setSavingSeo(true);
    const { error: saveError } = await requireSupabase()
      .from("site_settings")
      .upsert(
        [
          {
            setting_key: "seo_title",
            setting_value: { value: title.trim() },
            updated_at: new Date().toISOString(),
          },
          {
            setting_key: "seo_description",
            setting_value: { value: description.trim() },
            updated_at: new Date().toISOString(),
          },
        ],
        { onConflict: "setting_key" },
      );
    setSavingSeo(false);
    if (saveError) {
      toast.error(saveError.message);
      return;
    }
    toast.success("Search and sharing metadata saved.");
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] }),
      queryClient.invalidateQueries({ queryKey: ["public-landing"] }),
    ]);
  };

  if (isLoading) return <AdminCard>Loading admin settings…</AdminCard>;
  if (error || !data) {
    return (
      <AdminCard>
        <p className="text-sm text-destructive">{error?.message || "Settings could not be loaded."}</p>
      </AdminCard>
    );
  }

  return (
    <div>
      <PageHeading
        eyebrow="ACCOUNT & SITE"
        title="Admin Settings"
        description="Manage your administrator profile and the public page's search and sharing details."
      />
      <div className="grid gap-5 xl:grid-cols-2">
        <AdminCard>
          <div className="mb-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-dark">
              <UserRound className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold">Your profile</h2>
              <p className="mt-1 text-xs text-muted-foreground">Administrator account details</p>
            </div>
          </div>
          <div className="grid gap-5">
            <Field label="Display name">
              <AdminInput
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Your name"
              />
            </Field>
            <Field label="Email address"><AdminInput value={data.user.email || ""} disabled /></Field>
            <div className="flex items-center gap-2 rounded-xl bg-primary-soft p-3 text-xs font-bold text-accent-foreground">
              <ShieldCheck className="size-4 shrink-0" /> Authorized administrator
            </div>
            <AdminButton loading={savingProfile} onClick={saveProfile} className="w-full sm:w-auto sm:self-start">
              <Save className="size-4" /> Save profile
            </AdminButton>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="text-sm font-extrabold">SEO and social sharing</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Used for the public page title, description and Open Graph text.
          </p>
          <div className="mt-5 grid gap-5">
            <Field label="Page title"><AdminInput value={title} onChange={(event) => setTitle(event.target.value)} /></Field>
            <Field label="Meta description"><AdminTextarea value={description} onChange={(event) => setDescription(event.target.value)} /></Field>
            <AdminButton loading={savingSeo} onClick={saveSeo} className="w-full sm:w-auto sm:self-start">
              <Save className="size-4" /> Save SEO settings
            </AdminButton>
          </div>
        </AdminCard>
      </div>
      <AdminCard className="mt-5">
        <h2 className="text-sm font-extrabold">Administrator security</h2>
        <p className="mt-2 text-xs leading-6 text-muted-foreground">
          There is no public sign-up or role selection. Add additional admins only through the
          protected Supabase dashboard by assigning their auth user ID the admin role.
          Administrator permissions are enforced by RLS, not by this screen.
        </p>
      </AdminCard>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BarChart3, CheckCircle2, CircleOff, Code2, Facebook, Save, ShieldCheck, TestTube2 } from "lucide-react";
import { toast } from "sonner";

import { requireSupabase } from "@/lib/supabase";
import { readJsonString } from "@/lib/json-value";
import { pixelIdIsValid } from "@/lib/meta-pixel";
import { AdminButton, AdminCard, AdminInput, Field, PageHeading, Toggle } from "@/components/admin/ui";

async function getIntegration() {
  const { data, error } = await requireSupabase().from("integrations").select("configuration_json, is_enabled").eq("integration_name", "meta_pixel").maybeSingle();
  if (error) throw error;
  return data;
}

export function Integrations() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-integration"], queryFn: getIntegration });
  const [pixelId, setPixelId] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [consentMode, setConsentMode] = useState<"automatic" | "required">("required");
  const [saving, setSaving] = useState(false);
  const [testStatus, setTestStatus] = useState("");

  useEffect(() => {
    if (!data) return;
    setPixelId(readJsonString(data.configuration_json, "pixel_id"));
    setEnabled(data.is_enabled);
    setConsentMode(readJsonString(data.configuration_json, "consent_mode") === "automatic" ? "automatic" : "required");
  }, [data]);

  const save = async () => {
    if (enabled && !pixelIdIsValid(pixelId)) {
      toast.error("Enter a valid numeric Meta Pixel ID before enabling it.");
      return;
    }
    setSaving(true);
    const { error: saveError } = await requireSupabase().from("integrations").upsert({ integration_name: "meta_pixel", configuration_json: { pixel_id: pixelId.trim(), consent_mode: consentMode }, is_enabled: enabled, updated_at: new Date().toISOString() }, { onConflict: "integration_name" });
    setSaving(false);
    if (saveError) {
      toast.error(saveError.message);
      return;
    }
    toast.success("Meta Pixel settings saved.");
    setTestStatus("");
    await Promise.all([queryClient.invalidateQueries({ queryKey: ["admin-integration"] }), queryClient.invalidateQueries({ queryKey: ["public-landing"] })]);
  };

  const test = () => {
    if (!pixelIdIsValid(pixelId)) setTestStatus("Not configured: enter a valid numeric Pixel ID containing 5–25 digits.");
    else if (!enabled) setTestStatus("Valid Pixel ID, but the integration is disabled. No script will load.");
    else setTestStatus(`Ready: Pixel ${pixelId} is valid and enabled. Save settings, then open the public page to test events in Meta Events Manager.`);
  };

  if (isLoading) return <AdminCard>Loading integrations…</AdminCard>;
  if (error) return <AdminCard><p className="text-sm text-destructive">{error.message}</p></AdminCard>;

  return (
    <div>
      <PageHeading eyebrow="MEASUREMENT" title="Integrations" description="Configure advertising measurement without editing source code. Secret access tokens never belong here." />
      <AdminCard>
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground"><Facebook className="size-5" /></span><div className="min-w-0"><h2 className="text-sm font-extrabold">Facebook Meta Pixel</h2><p className="mt-1 text-xs text-muted-foreground">Browser PageView, ViewContent and Lead events</p></div></div><span className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-[0.65rem] font-extrabold ${enabled && pixelIdIsValid(pixelId) ? "bg-primary-soft text-accent-foreground" : "bg-muted text-muted-foreground"}`}>{enabled && pixelIdIsValid(pixelId) ? <CheckCircle2 className="size-3.5" /> : <CircleOff className="size-3.5" />}{enabled && pixelIdIsValid(pixelId) ? "CONFIGURED" : "NOT ACTIVE"}</span></div>
        <div className="mt-6 grid gap-5"><Field label="Facebook Pixel ID" hint="Numeric ID only. Find it in Meta Events Manager."><AdminInput inputMode="numeric" value={pixelId} onChange={(event) => { setPixelId(event.target.value.replace(/\D/g, "")); setTestStatus(""); }} placeholder="e.g. 123456789012345" /></Field><Field label="Consent behaviour" hint="Required shows a privacy choice and keeps Meta off until accepted. Automatic loads measurement immediately where legally appropriate."><select value={consentMode} onChange={(event) => setConsentMode(event.target.value as "automatic" | "required")} className="min-h-11 w-full min-w-0 max-w-full rounded-xl border border-input bg-background px-3.5 text-base outline-none sm:text-sm focus:border-primary focus:ring-3 focus:ring-primary/15"><option value="required">Require visitor consent before loading</option><option value="automatic">Load automatically</option></select></Field><Toggle checked={enabled} onChange={(value) => { setEnabled(value); setTestStatus(""); }} label="Enable Facebook Pixel" description="When disabled, the Meta script is not loaded and no Pixel events fire." /><div className="flex flex-col gap-2 sm:flex-row"><AdminButton loading={saving} onClick={save}><Save className="size-4" /> Save integration</AdminButton><AdminButton variant="secondary" onClick={test}><TestTube2 className="size-4" /> Test configuration</AdminButton></div>{testStatus && <p className="rounded-xl bg-secondary p-4 text-xs leading-5 text-secondary-foreground" role="status">{testStatus}</p>}</div>
        <div className="mt-6 rounded-xl border border-border bg-background p-4"><p className="flex items-center gap-2 text-xs font-extrabold"><ShieldCheck className="size-4 text-primary" /> Event rules</p><ul className="mt-3 space-y-2 text-xs leading-5 text-muted-foreground"><li>• PageView fires once when the landing page loads.</li><li>• ViewContent fires once when the main training content enters view.</li><li>• Lead fires only after a WhatsApp CTA click; it does not confirm membership.</li><li>• fbclid and UTM parameters are preserved for first-party analytics.</li></ul></div>
      </AdminCard>
      <h2 className="mb-4 mt-8 text-sm font-extrabold">Future integrations</h2>
      <div className="grid gap-4 md:grid-cols-3">{[{ name: "Google Analytics 4", icon: BarChart3 }, { name: "Google Tag Manager", icon: Code2 }, { name: "Meta Conversions API", icon: ShieldCheck }].map((item) => <AdminCard key={item.name} className="opacity-70"><item.icon className="size-5 text-muted-foreground" /><h3 className="mt-4 text-sm font-extrabold">{item.name}</h3><p className="mt-2 text-xs leading-5 text-muted-foreground">Not active. The integration structure can be extended when this service is properly configured.</p></AdminCard>)}</div>
    </div>
  );
}

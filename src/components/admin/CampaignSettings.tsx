import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { toast } from "sonner";

import { requireSupabase } from "@/lib/supabase";
import { WHATSAPP_URL } from "@/lib/default-content";
import { AdminButton, AdminCard, AdminInput, Field, PageHeading, Toggle } from "@/components/admin/ui";

async function getCampaign() {
  const { data, error } = await requireSupabase().from("campaigns").select("*").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  return data;
}

export function CampaignSettings() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-campaign"], queryFn: getCampaign });
  const [name, setName] = useState("AI Subscription Masterclass");
  const [price, setPrice] = useState("₦6,000");
  const [url, setUrl] = useState(WHATSAPP_URL);
  const [status, setStatus] = useState("active");
  const [minutes, setMinutes] = useState(120);
  const [published, setPublished] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    setName(data.campaign_name);
    setPrice(data.price_display);
    setUrl(data.cta_url);
    setStatus(data.status);
    setMinutes(data.countdown_minutes);
    setPublished(data.landing_published);
    setStartDate(data.start_date ? new Date(data.start_date).toISOString().slice(0, 16) : "");
    setEndDate(data.end_date ? new Date(data.end_date).toISOString().slice(0, 16) : "");
  }, [data]);

  const save = async () => {
    if (!name.trim() || !price.trim()) {
      toast.error("Campaign name and price display are required.");
      return;
    }
    try {
      if (new URL(url).protocol !== "https:") throw new Error("HTTPS required");
    } catch {
      toast.error("Enter a valid complete HTTPS CTA URL.");
      return;
    }
    if (minutes < 1 || minutes > 10080) {
      toast.error("Countdown must be between 1 and 10,080 minutes.");
      return;
    }
    if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
      toast.error("End date must be after the start date.");
      return;
    }
    setSaving(true);
    const values = {
      campaign_name: name.trim(),
      price_display: price.trim(),
      cta_url: url.trim(),
      status,
      countdown_minutes: minutes,
      landing_published: published,
      start_date: startDate ? new Date(startDate).toISOString() : null,
      end_date: endDate ? new Date(endDate).toISOString() : null,
      updated_at: new Date().toISOString(),
    };
    const result = data
      ? await requireSupabase().from("campaigns").update(values).eq("id", data.id)
      : await requireSupabase().from("campaigns").insert(values);
    setSaving(false);
    if (result.error) {
      toast.error(result.error.message);
      return;
    }
    toast.success("Campaign settings saved and public configuration refreshed.");
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-campaign"] }),
      queryClient.invalidateQueries({ queryKey: ["public-landing"] }),
    ]);
  };

  if (isLoading) return <AdminCard>Loading campaign settings…</AdminCard>;
  if (error) return <AdminCard><p className="text-sm text-destructive">{error.message}</p></AdminCard>;

  return (
    <div>
      <PageHeading eyebrow="CAMPAIGN CONTROL" title="Campaign Settings" description="Control the public offer display, CTA destination, publication and personal reminder duration." />
      <AdminCard>
        <div className="grid gap-5">
          <Field label="Campaign name"><AdminInput value={name} onChange={(event) => setName(event.target.value)} /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Product price display" hint="Text shown in the yellow price highlight."><AdminInput value={price} onChange={(event) => setPrice(event.target.value)} /></Field>
            <Field label="Countdown duration (minutes)"><AdminInput type="number" min={1} max={10080} value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} /></Field>
          </div>
          <Field label="Main CTA destination" hint="All primary and secondary conversion buttons use this destination."><AdminInput type="url" value={url} onChange={(event) => setUrl(event.target.value)} /></Field>
          <Field label="Campaign status"><select value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-11 w-full min-w-0 max-w-full rounded-xl border border-input bg-background px-3.5 text-base outline-none sm:text-sm focus:border-primary"><option value="active">Active</option><option value="draft">Draft</option><option value="paused">Paused</option><option value="ended">Ended</option></select></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Optional campaign start"><AdminInput type="datetime-local" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></Field>
            <Field label="Optional campaign end"><AdminInput type="datetime-local" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></Field>
          </div>
          <Toggle checked={published} onChange={setPublished} label="Landing page published" description="Turn off to show visitors a simple unavailable message." />
          <div className="rounded-xl bg-highlight/25 p-4 text-xs leading-5 text-highlight-foreground">The countdown remains labelled as a personal reminder. Configure and communicate a genuine deadline separately before making any expiry claims.</div>
          <AdminButton loading={saving} onClick={save} className="sm:self-start"><Save className="size-4" /> Save campaign settings</AdminButton>
        </div>
      </AdminCard>
    </div>
  );
}

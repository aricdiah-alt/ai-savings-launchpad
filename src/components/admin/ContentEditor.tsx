import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Save, Send } from "lucide-react";
import { toast } from "sonner";

import { requireSupabase } from "@/lib/supabase";
import { DEFAULT_CONTENT, normalizeContent, type LandingContent } from "@/lib/default-content";
import { AdminButton, AdminCard, AdminInput, AdminTextarea, Field, PageHeading, Toggle } from "@/components/admin/ui";

async function getContent() {
  const { data, error } = await requireSupabase()
    .from("landing_page_content")
    .select("content_json, draft_json, is_published")
    .eq("section_key", "landing")
    .maybeSingle();
  if (error) throw error;
  return data;
}

export function ContentEditor() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-content"], queryFn: getContent });
  const [draft, setDraft] = useState<LandingContent>(DEFAULT_CONTENT);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    if (data) setDraft(normalizeContent(data.draft_json || data.content_json));
  }, [data]);

  const update = <K extends keyof LandingContent>(key: K, value: LandingContent[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const updateBenefit = (index: number, key: "title" | "description", value: string) =>
    setDraft((current) => ({
      ...current,
      benefits: current.benefits.map((benefit, benefitIndex) =>
        benefitIndex === index ? { ...benefit, [key]: value } : benefit,
      ),
    }));
  const updateBonus = (index: number, value: string) =>
    setDraft((current) => ({
      ...current,
      bonuses: current.bonuses.map((bonus, bonusIndex) => (bonusIndex === index ? value : bonus)),
    }));

  const validate = () => {
    try {
      if (new URL(draft.cta_url).protocol !== "https:") throw new Error("HTTPS required");
    } catch {
      toast.error("Enter a valid complete HTTPS CTA URL.");
      return false;
    }
    if (draft.countdown_minutes < 1 || draft.countdown_minutes > 10080) {
      toast.error("Countdown must be between 1 and 10,080 minutes.");
      return false;
    }
    return true;
  };

  const syncCampaign = async () => {
    const supabase = requireSupabase();
    const { data: campaign, error: readError } = await supabase
      .from("campaigns")
      .select("id")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (readError) throw readError;
    if (!campaign) return;
    const { error: updateError } = await supabase
      .from("campaigns")
      .update({
        cta_url: draft.cta_url,
        countdown_minutes: draft.countdown_minutes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", campaign.id);
    if (updateError) throw updateError;
  };

  const saveDraft = async () => {
    if (!validate()) return;
    setSaving(true);
    const { error: saveError } = await requireSupabase().from("landing_page_content").upsert(
      {
        section_key: "landing",
        content_json: data?.content_json || DEFAULT_CONTENT,
        draft_json: draft,
        is_published: data?.is_published ?? false,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "section_key" },
    );
    setSaving(false);
    if (saveError) {
      toast.error(saveError.message);
      return;
    }
    toast.success("Draft saved. Public content is unchanged until you publish.");
    await queryClient.invalidateQueries({ queryKey: ["admin-content"] });
  };

  const publish = async () => {
    if (!validate()) return;
    setPublishing(true);
    const { error: publishError } = await requireSupabase().from("landing_page_content").upsert(
      {
        section_key: "landing",
        content_json: draft,
        draft_json: draft,
        is_published: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "section_key" },
    );
    if (publishError) {
      setPublishing(false);
      toast.error(publishError.message);
      return;
    }
    try {
      await syncCampaign();
    } catch (syncError) {
      setPublishing(false);
      toast.error(syncError instanceof Error ? syncError.message : "Campaign synchronization failed.");
      return;
    }
    setPublishing(false);
    toast.success("Changes published to the landing page.");
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-content"] }),
      queryClient.invalidateQueries({ queryKey: ["public-landing"] }),
    ]);
  };

  if (isLoading) return <AdminCard>Loading landing page editor…</AdminCard>;
  if (error) return <AdminCard><p className="text-sm text-destructive">{error.message}</p></AdminCard>;

  return (
    <div>
      <PageHeading
        eyebrow="NO CODE REQUIRED"
        title="Landing Page Editor"
        description="Save a private draft first, then publish when you want visitors to see your changes."
        action={<a href="/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-extrabold hover:bg-secondary"><Eye className="size-4" /> View public page</a>}
      />
      <div className="space-y-5">
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Hero content</h2>
          <div className="grid gap-5">
            <Field label="Introductory badge"><AdminInput value={draft.badge} onChange={(event) => update("badge", event.target.value)} /></Field>
            <Field label="Headline — opening"><AdminTextarea value={draft.headline_start} onChange={(event) => update("headline_start", event.target.value)} /></Field>
            <Field label="Headline — yellow highlight" hint="Campaign price display replaces the price in this phrase when configured."><AdminInput value={draft.headline_highlight} onChange={(event) => update("headline_highlight", event.target.value)} /></Field>
            <Field label="Headline — ending"><AdminTextarea value={draft.headline_end} onChange={(event) => update("headline_end", event.target.value)} /></Field>
            <Field label="Supporting headline"><AdminTextarea value={draft.supporting_text} onChange={(event) => update("supporting_text", event.target.value)} /></Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Main CTA text"><AdminInput value={draft.cta_text} onChange={(event) => update("cta_text", event.target.value)} /></Field>
              <Field label="CTA WhatsApp link"><AdminInput type="url" value={draft.cta_url} onChange={(event) => update("cta_url", event.target.value)} /></Field>
            </div>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Benefits</h2>
          <Field label="Section heading"><AdminInput value={draft.benefits_heading} onChange={(event) => update("benefits_heading", event.target.value)} /></Field>
          <div className="mt-5 space-y-5">
            {draft.benefits.map((benefit, index) => (
              <div key={index} className="rounded-xl border border-border bg-background p-4">
                <p className="mb-4 text-[0.65rem] font-extrabold tracking-wider text-primary">BENEFIT {index + 1}</p>
                <div className="grid gap-4">
                  <Field label="Heading"><AdminInput value={benefit.title} onChange={(event) => updateBenefit(index, "title", event.target.value)} /></Field>
                  <Field label="Description"><AdminTextarea value={benefit.description} onChange={(event) => updateBenefit(index, "description", event.target.value)} /></Field>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Exclusive bonuses</h2>
          <Field label="Section heading"><AdminInput value={draft.bonuses_heading} onChange={(event) => update("bonuses_heading", event.target.value)} /></Field>
          <div className="mt-5 grid gap-4">{draft.bonuses.map((bonus, index) => <Field key={index} label={`Bonus ${index + 1}`}><AdminInput value={bonus} onChange={(event) => updateBonus(index, event.target.value)} /></Field>)}</div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Final call to action</h2>
          <div className="grid gap-5">
            <Field label="Final heading"><AdminTextarea value={draft.final_heading} onChange={(event) => update("final_heading", event.target.value)} /></Field>
            <Field label="Supporting text"><AdminTextarea value={draft.final_text} onChange={(event) => update("final_text", event.target.value)} /></Field>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Display and countdown</h2>
          <div className="grid gap-4">
            <Field label="Countdown duration (minutes)" hint="120 minutes = 2 hours. Each visitor's deadline persists across refreshes."><AdminInput type="number" min={1} max={10080} value={draft.countdown_minutes} onChange={(event) => update("countdown_minutes", Number(event.target.value))} /></Field>
            <Toggle checked={draft.show_countdown} onChange={(value) => update("show_countdown", value)} label="Show countdown" description="Displayed as a personal learning reminder, not a false deadline." />
            <Toggle checked={draft.show_hero} onChange={(value) => update("show_hero", value)} label="Show hero section" />
            <Toggle checked={draft.show_logos} onChange={(value) => update("show_logos", value)} label="Show AI logo marquee" />
          </div>
        </AdminCard>
        <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 flex flex-col gap-2 rounded-2xl border border-border bg-card p-3 shadow-(--shadow-soft) sm:flex-row sm:justify-end">
          <AdminButton variant="secondary" loading={saving} onClick={saveDraft}><Save className="size-4" /> Save Changes</AdminButton>
          <AdminButton loading={publishing} onClick={publish}><Send className="size-4" /> Publish Changes</AdminButton>
        </div>
      </div>
    </div>
  );
}

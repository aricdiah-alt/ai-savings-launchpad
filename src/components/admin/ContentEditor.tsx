import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Eye, Plus, Save, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { requireSupabase } from "@/lib/supabase";
import {
  DEFAULT_CONTENT,
  normalizeContent,
  SECTION_KEYS,
  type SectionKey,
  type LandingContent,
} from "@/lib/default-content";
import { MediaField } from "@/components/admin/MediaField";

import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminTextarea,
  Field,
  PageHeading,
  Toggle,
} from "@/components/admin/ui";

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
    if (
      !Number.isFinite(draft.countdown_minutes) ||
      !Number.isInteger(draft.countdown_minutes) ||
      draft.countdown_minutes < 1 ||
      draft.countdown_minutes > 10080
    ) {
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
      .eq("status", "active")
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
    try {
      const { error: saveError } = await requireSupabase()
        .from("landing_page_content")
        .upsert(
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
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Draft could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const publish = async () => {
    if (!validate()) return;
    setPublishing(true);
    try {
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
        toast.error(
          syncError instanceof Error ? syncError.message : "Campaign synchronization failed.",
        );
        return;
      }
      setPublishing(false);
      toast.success("Changes published to the landing page.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-content"] }),
        queryClient.invalidateQueries({ queryKey: ["public-landing"] }),
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Changes could not be published.");
    } finally {
      setPublishing(false);
    }
  };

  const text = (key: keyof LandingContent, label: string, multiline = false) => (
    <Field key={`text_${key}`} label={label}>
      {multiline ? (
        <AdminTextarea
          value={String(draft[key])}
          onChange={(event) => update(key, event.target.value as never)}
        />
      ) : (
        <AdminInput
          value={String(draft[key])}
          onChange={(event) => update(key, event.target.value as never)}
        />
      )}
    </Field>
  );
  const media = (key: string, label: string) => (
    <MediaField
      key={`media_${key}`}
      label={label}
      value={draft.media[key] || ""}
      onChange={(value) =>
        setDraft((current) => ({ ...current, media: { ...current.media, [key]: value } }))
      }
    />
  );
  const move = (index: number, direction: number) => {
    const order = [...draft.section_order];
    const current = order[index];
    const next = order[index + direction];
    if (!current || !next) return;
    order[index] = next;
    order[index + direction] = current;
    update("section_order", order);
  };
  const removeMediaItem = (kind: "benefit" | "bonus", index: number) => {
    const updated = { ...draft.media };
    const count = kind === "benefit" ? draft.benefits.length : draft.bonuses.length;
    for (let position = index; position < count - 1; position++)
      updated[`${kind}_${position}`] = updated[`${kind}_${position + 1}`] || "";
    delete updated[`${kind}_${count - 1}`];
    update("media", updated);
  };
  const sectionNames: Record<SectionKey, string> = {
    header: "Header",
    hero: "Main headline & featured product",
    logos: "Logo strip",
    countdown: "Countdown",
    benefits: "Benefits",
    bonuses: "Bonuses",
    final: "Final call to action",
    footer: "Footer",
  };
  if (isLoading) return <AdminCard>Loading landing page editor…</AdminCard>;
  if (error)
    return (
      <AdminCard>
        <p className="text-sm text-destructive">{error.message}</p>
      </AdminCard>
    );

  return (
    <div>
      <PageHeading
        eyebrow="YOUR PAGE TEMPLATE"
        title="Landing Page Editor"
        description="Save a private draft, then publish your changes."
        action={
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-extrabold hover:bg-secondary"
          >
            <Eye className="size-4" /> View public page
          </a>
        }
      />
      <div className="space-y-5">
        <p className="rounded-lg border border-border bg-secondary p-4 text-xs leading-5 text-muted-foreground">
          Image links and icons are ready. Uploads require your workspace owner to allow public
          files; that setting currently blocks image storage.
        </p>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Page layout</h2>
          <div className="space-y-3">
            {draft.section_order.map((section, index) => (
              <div
                key={section}
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2"
              >
                <Toggle
                  checked={draft[`show_${section}`]}
                  onChange={(value) => update(`show_${section}`, value)}
                  label={sectionNames[section]}
                />
                <div className="flex flex-col gap-1">
                  <AdminButton
                    variant="secondary"
                    aria-label={`Move ${sectionNames[section]} up`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp className="size-4" />
                  </AdminButton>
                  <AdminButton
                    variant="secondary"
                    aria-label={`Move ${sectionNames[section]} down`}
                    disabled={index === draft.section_order.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown className="size-4" />
                  </AdminButton>
                </div>
              </div>
            ))}
          </div>
          <Field label="Colour theme">
            <select
              aria-label="Colour theme"
              className="mt-3 min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground"
              value={draft.theme}
              onChange={(event) =>
                update(
                  "theme",
                  event.target.value === "ocean" || event.target.value === "rose"
                    ? event.target.value
                    : "original",
                )
              }
            >
              <option value="original">Green, yellow & purple</option>
              <option value="ocean">Teal, yellow & blue</option>
              <option value="rose">Rose, yellow & green</option>
            </select>
          </Field>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Header & buttons</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {text("brand_name", "Site name")}
            {text("header_cta", "Header button text")}
            {text("cta_text", "Main button text")}
            {text("cta_url", "Button destination (HTTPS)")}
            {media("brand", "Site logo")}
            {media("cta", "Button icon")}
            {media("cta_arrow", "Button arrow icon")}
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Main headline</h2>
          <div className="grid gap-5">
            {text("badge", "Introductory badge")}
            {text("headline_start", "Headline — opening", true)}
            {text("headline_highlight", "Headline — highlighted text")}
            {text("headline_end", "Headline — ending", true)}
            <Toggle
              checked={draft.use_campaign_price}
              onChange={(value) => update("use_campaign_price", value)}
              label="Use campaign price in highlighted text"
              description="Switch off to publish your own highlighted wording."
            />
            {text("supporting_text", "Supporting text", true)}
            {text("hero_reassurance", "Reassurance text")}
            <Field label="Short points — one per line">
              <AdminTextarea
                value={draft.hero_points.join("\n")}
                onChange={(event) => update("hero_points", event.target.value.split("\n"))}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              {media("hero_badge", "Introductory icon")}
              {media("reassurance", "Reassurance icon")}
              {media("hero_check", "Short point icon")}
            </div>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Featured product</h2>
          <div className="grid gap-5">
            <Toggle
              checked={draft.show_featured}
              onChange={(value) => update("show_featured", value)}
              label="Show featured product"
            />
            {text("featured_badge", "Product badge")}
            {text("featured_brand", "Product brand")}
            {text("featured_title", "Product name")}
            {text("featured_label", "Price introduction")}
            {text("featured_description", "Product description", true)}
            {text("featured_note", "Product note")}
            <div className="grid gap-5 sm:grid-cols-2">
              {media("featured", "Product image or logo")}
              {media("featured_badge", "Product badge icon")}
              {media("featured_note", "Product note icon")}
            </div>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Logo strip</h2>
          {text("logos_heading", "Logo strip heading")}
          <div className="mt-5 space-y-5">
            {draft.logos.map((logo, index) => (
              <div key={logo.id} className="space-y-4 border-t border-border pt-4">
                <Field label={`Logo ${index + 1} name`}>
                  <AdminInput
                    value={logo.name}
                    onChange={(event) => {
                      const name = event.target.value;
                      setDraft((current) => ({
                        ...current,
                        logos: current.logos.map((row) =>
                          row.id === logo.id ? { ...row, name } : row,
                        ),
                      }));
                    }}
                  />
                </Field>
                <MediaField
                  label={`Logo ${index + 1}`}
                  value={logo.src}
                  onChange={(value) =>
                    setDraft((current) => ({
                      ...current,
                      logos: current.logos.map((row) =>
                        row.id === logo.id ? { ...row, src: value } : row,
                      ),
                    }))
                  }
                />
                <AdminButton
                  variant="secondary"
                  aria-label={`Remove logo ${index + 1}`}
                  onClick={() =>
                    update(
                      "logos",
                      draft.logos.filter((_, position) => position !== index),
                    )
                  }
                >
                  <Trash2 className="size-4" /> Remove logo
                </AdminButton>
              </div>
            ))}
            <AdminButton
              variant="secondary"
              onClick={() =>
                update("logos", [
                  ...draft.logos,
                  { id: crypto.randomUUID(), name: "New logo", src: "icon:Star" },
                ])
              }
            >
              <Plus className="size-4" /> Add logo
            </AdminButton>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Countdown</h2>
          <div className="grid gap-5">
            {text("countdown_badge", "Countdown badge")}
            {text("countdown_heading", "Countdown heading")}
            {text("countdown_text", "Supporting text", true)}
            {text("countdown_expired", "Message when time reaches zero")}
            <Field label="Duration (minutes)">
              <AdminInput
                type="number"
                min={1}
                max={10080}
                value={draft.countdown_minutes}
                onChange={(event) => update("countdown_minutes", Number(event.target.value))}
              />
            </Field>
            {media("countdown", "Countdown icon")}
            <p className="text-xs leading-5 text-muted-foreground">
              The personal-reminder disclaimer remains visible whenever the countdown is shown.
            </p>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Benefits</h2>
          <div className="grid gap-5">
            {text("benefits_badge", "Section badge")}
            {text("benefits_heading", "Section heading")}
            {text("benefits_text", "Section description", true)}
            {media("benefit_check", "Benefit check icon")}
            {draft.benefits.map((benefit, index) => (
              <div key={index} className="space-y-4 border-t border-border pt-4">
                <Field label={`Benefit ${index + 1} heading`}>
                  <AdminInput
                    value={benefit.title}
                    onChange={(event) => updateBenefit(index, "title", event.target.value)}
                  />
                </Field>
                <Field label="Description">
                  <AdminTextarea
                    value={benefit.description}
                    onChange={(event) => updateBenefit(index, "description", event.target.value)}
                  />
                </Field>
                {media(`benefit_${index}`, `Benefit ${index + 1} image or icon`)}
                <AdminButton
                  variant="secondary"
                  aria-label={`Remove benefit ${index + 1}`}
                  onClick={() => {
                    removeMediaItem("benefit", index);
                    update(
                      "benefits",
                      draft.benefits.filter((_, position) => position !== index),
                    );
                  }}
                >
                  <Trash2 className="size-4" /> Remove benefit
                </AdminButton>
              </div>
            ))}
            <AdminButton
              variant="secondary"
              onClick={() =>
                update("benefits", [...draft.benefits, { title: "New benefit", description: "" }])
              }
            >
              <Plus className="size-4" /> Add benefit
            </AdminButton>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Bonuses</h2>
          <div className="grid gap-5">
            {text("bonuses_badge", "Section badge")}
            {text("bonuses_heading", "Section heading")}
            {text("bonuses_text", "Section description", true)}
            {media("bonuses", "Bonus badge icon")}
            {draft.bonuses.map((bonus, index) => (
              <div key={index} className="space-y-4 border-t border-border pt-4">
                <Field label={`Bonus ${index + 1}`}>
                  <AdminInput
                    value={bonus}
                    onChange={(event) => updateBonus(index, event.target.value)}
                  />
                </Field>
                {media(`bonus_${index}`, `Bonus ${index + 1} image or icon`)}
                <AdminButton
                  variant="secondary"
                  aria-label={`Remove bonus ${index + 1}`}
                  onClick={() => {
                    removeMediaItem("bonus", index);
                    update(
                      "bonuses",
                      draft.bonuses.filter((_, position) => position !== index),
                    );
                  }}
                >
                  <Trash2 className="size-4" /> Remove bonus
                </AdminButton>
              </div>
            ))}
            <AdminButton
              variant="secondary"
              onClick={() => update("bonuses", [...draft.bonuses, "New bonus"])}
            >
              <Plus className="size-4" /> Add bonus
            </AdminButton>
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Final call to action</h2>
          <div className="grid gap-5">
            {text("final_heading", "Final heading", true)}
            {text("final_text", "Supporting text", true)}
            {text("final_note", "Button note")}
            {media("final", "Final section icon")}
            {media("final_note", "Button note icon")}
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Footer</h2>
          <div className="grid gap-5">
            {text("footer_name", "Footer name")}
            {text("footer_text", "Footer text", true)}
            {media("footer", "Footer logo or icon")}
          </div>
        </AdminCard>
        <AdminCard>
          <h2 className="mb-5 text-sm font-extrabold">Section photos</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {SECTION_KEYS.map((section) =>
              media(`${section}_image`, `${sectionNames[section]} photo`),
            )}
          </div>
        </AdminCard>
        <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 flex flex-col gap-2 rounded-2xl border border-border bg-card p-3 shadow-(--shadow-soft) sm:flex-row sm:justify-end">
          <AdminButton
            variant="secondary"
            loading={saving}
            disabled={publishing}
            onClick={saveDraft}
          >
            <Save className="size-4" /> Save Changes
          </AdminButton>
          <AdminButton loading={publishing} disabled={saving} onClick={publish}>
            <Send className="size-4" /> Publish Changes
          </AdminButton>
        </div>
      </div>
    </div>
  );
}

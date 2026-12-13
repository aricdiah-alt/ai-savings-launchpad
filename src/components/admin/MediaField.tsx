import { useEffect, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { requireSupabase } from "@/lib/supabase";
import { safeMediaUrl } from "@/lib/default-content";
import { validateMediaFile } from "@/lib/template-media";
import { EditableVisual, TEMPLATE_ICONS } from "@/components/landing/EditableVisual";
import { AdminButton, AdminInput, Field } from "@/components/admin/ui";

export function MediaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const callback = useRef(onChange);
  callback.current = onChange;
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [uploading, setUploading] = useState(false);
  const upload = async (file: File) => {
    const invalid = validateMediaFile(file);
    if (invalid) {
      toast.error(invalid);
      return;
    }
    setUploading(true);
    try {
      const client = requireSupabase();
      const {
        data: { user },
        error: authError,
      } = await client.auth.getUser();
      if (authError || !user) throw new Error("Sign in as an administrator to upload images.");
      const extension =
        file.type === "image/jpeg"
          ? "jpg"
          : file.type === "image/x-icon"
            ? "ico"
            : file.type.split("/")[1];
      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error } = await client.storage
        .from("landing-media")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (error)
        throw new Error(
          `Upload unavailable: ${error.message}. Public-file access and the landing-media bucket must be enabled; you can use an HTTPS image link instead.`,
        );
      if (!mounted.current) return;
      callback.current(client.storage.from("landing-media").getPublicUrl(path).data.publicUrl);
      toast.success("Image uploaded. Publish your changes to show it on the home page.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <div className="min-w-0 space-y-3">
      <Field label={label}>
        <select
          aria-label={`${label} icon`}
          value={value.startsWith("icon:") || value === "whatsapp" ? value : "image"}
          onChange={(event) => onChange(event.target.value === "image" ? "" : event.target.value)}
          className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground"
        >
          <option value="image">Image / default icon</option>
          <option value="whatsapp">WhatsApp</option>
          {Object.keys(TEMPLATE_ICONS).map((name) => (
            <option key={name} value={`icon:${name}`}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={`${label} image URL`}>
        <AdminInput
          type="url"
          placeholder="https://…"
          value={value.startsWith("icon:") || value === "whatsapp" ? "" : value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => {
            if (value && !safeMediaUrl(value)) {
              toast.error("Use a complete HTTPS image URL.");
              onChange("");
            }
          }}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        {value && (
          <span className="flex size-11 items-center justify-center rounded-lg border border-border bg-secondary text-primary">
            <EditableVisual value={safeMediaUrl(value)} />
          </span>
        )}
        <AdminButton
          type="button"
          variant="secondary"
          loading={uploading}
          onClick={() => input.current?.click()}
        >
          <Upload className="size-4" /> Upload image
        </AdminButton>
        {value && (
          <AdminButton
            type="button"
            variant="secondary"
            aria-label={`Reset ${label}`}
            onClick={() => onChange("")}
          >
            <X className="size-4" />
          </AdminButton>
        )}
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/x-icon"
          className="hidden"
          aria-label={`Upload ${label}`}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
          }}
        />
      </div>
    </div>
  );
}

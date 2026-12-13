import { siWhatsapp } from "simple-icons";

import { EditableVisual } from "@/components/landing/EditableVisual";

import { cn } from "@/lib/utils";
import type { CtaLocation } from "@/lib/tracking";
import { recordTrackingEvent } from "@/lib/tracking";
import { trackLead } from "@/lib/meta-pixel";
import type { RuntimeConfig } from "@/lib/default-content";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d={siWhatsapp.path} />
    </svg>
  );
}

type ConversionLinkProps = {
  url: string;
  label: string;
  location: CtaLocation;
  runtime: RuntimeConfig;
  variant?: "primary" | "light" | "outline";
  className?: string;
  compact?: boolean;
  icon?: string;
  arrowIcon?: string;
};

export function ConversionLink({
  url,
  label,
  location,
  runtime,
  variant = "primary",
  className,
  compact = false,
  icon = "whatsapp",
  arrowIcon = "icon:ArrowUpRight",
}: ConversionLinkProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      data-cta-location={location}
      onClick={() => {
        trackLead(runtime, location);
        void recordTrackingEvent("lead", location);
      }}
      className={cn(
        "group inline-flex w-full min-w-0 max-w-full min-h-12 sm:w-auto items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-center sm:px-5 text-[0.77rem] font-extrabold tracking-[0.02em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        compact ? "sm:min-h-11 sm:px-4" : "sm:min-h-14 sm:px-7 sm:text-sm",
        variant === "primary" &&
          "bg-primary text-primary-foreground shadow-(--shadow-button) hover:-translate-y-0.5 hover:bg-primary-dark",
        variant === "light" &&
          "bg-background text-foreground shadow-(--shadow-card) hover:-translate-y-0.5 hover:bg-highlight",
        variant === "outline" && "border border-border bg-card text-foreground hover:bg-secondary",
        className,
      )}
    >
      <EditableVisual value={icon} className={cn("size-5 shrink-0", !compact && "sm:size-6")} />
      <span className="min-w-0 wrap-anywhere">{label}</span>
      <EditableVisual
        value={arrowIcon}
        fallback="ArrowUpRight"
        className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </a>
  );
}

import type { LogoContent } from "@/lib/default-content";
import { EditableVisual } from "@/components/landing/EditableVisual";

function LogoSet({ logos, hidden = false }: { logos: LogoContent[]; hidden?: boolean }) {
  return (
    <div aria-hidden={hidden} className="flex shrink-0 items-center">
      {logos.map((logo) => (
        <div
          key={logo.id}
          className="mx-2.5 flex min-w-32 items-center justify-center gap-2.5 rounded-xl border border-border/80 bg-card px-4 py-3 shadow-xs sm:mx-3 sm:min-w-40"
        >
          <EditableVisual
            value={logo.src}
            alt={hidden ? "" : `${logo.name} logo`}
            className="size-6 shrink-0 sm:size-7"
          />
          <span className="text-xs font-extrabold tracking-tight text-foreground sm:text-sm">
            {logo.name}
          </span>
        </div>
      ))}
    </div>
  );
}

export function LogoMarquee({ logos, heading }: { logos: LogoContent[]; heading: string }) {
  if (!logos.length) return null;
  return (
    <section
      aria-label={heading || "Featured logos"}
      className="overflow-hidden border-y border-border bg-secondary/55 py-5 sm:py-6"
    >
      <p className="mb-4 text-center text-[0.65rem] font-extrabold tracking-[0.2em] text-muted-foreground">
        {heading}
      </p>
      <div className="marquee-track flex">
        <LogoSet logos={logos} />
        <LogoSet logos={logos} hidden />
      </div>
    </section>
  );
}

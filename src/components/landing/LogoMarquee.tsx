const logos = [
  { name: "ChatGPT", src: "/logos/chatgpt.svg" },
  { name: "Grok", src: "/logos/grok.svg" },
  { name: "Muse", src: "/logos/muse.ico" },
  { name: "Lovable", src: "/logos/lovable.png" },
  { name: "HeyGen", src: "/logos/heygen.ico" },
  { name: "Higgsfield", src: "/logos/higgsfield.ico" },
  { name: "ElevenLabs", src: "/logos/elevenlabs.svg" },
];

function LogoSet({ hidden = false }: { hidden?: boolean }) {
  return (
    <div aria-hidden={hidden} className="flex shrink-0 items-center">
      {logos.map((logo) => (
        <div
          key={logo.name}
          className="mx-2.5 flex min-w-32 items-center justify-center gap-2.5 rounded-xl border border-border/80 bg-card px-4 py-3 shadow-xs sm:mx-3 sm:min-w-40"
        >
          <img
            src={logo.src}
            alt={hidden ? "" : `${logo.name} logo`}
            width="28"
            height="28"
            loading="lazy"
            className="size-6 object-contain sm:size-7"
          />
          <span className="text-xs font-extrabold tracking-tight text-foreground sm:text-sm">{logo.name}</span>
        </div>
      ))}
    </div>
  );
}

export function LogoMarquee() {
  return (
    <section aria-label="AI platforms covered" className="overflow-hidden border-y border-border bg-secondary/55 py-5 sm:py-6">
      <p className="mb-4 text-center text-[0.65rem] font-extrabold tracking-[0.2em] text-muted-foreground">
        LEARN YOUR WAY ACROSS POPULAR AI PLATFORMS
      </p>
      <div className="marquee-track flex">
        <LogoSet />
        <LogoSet hidden />
      </div>
    </section>
  );
}

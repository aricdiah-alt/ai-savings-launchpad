import { Clock3 } from "lucide-react";

import { useCountdown } from "@/hooks/use-countdown";

function TimeBox({ value, label }: { value: number; label: string }) {
  const formatted = String(value).padStart(2, "0");
  return (
    <div className="flex min-w-0 flex-1 items-center justify-center gap-2 sm:flex-none">
      <div className="relative flex h-20 w-full max-w-28 items-center justify-center overflow-hidden rounded-2xl border border-border bg-card shadow-(--shadow-card) sm:h-24 sm:w-28">
        <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
        <span key={formatted} className="countdown-pop text-3xl font-extrabold tabular-nums tracking-tight text-foreground sm:text-4xl">
          {formatted}
        </span>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Countdown({ durationMinutes }: { durationMinutes: number }) {
  const { hours, minutes, seconds, expired } = useCountdown(durationMinutes);

  return (
    <section className="bg-background px-4 py-12 sm:py-16" aria-labelledby="countdown-title">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-highlight px-3.5 py-2 text-[0.68rem] font-extrabold tracking-[0.08em] text-highlight-foreground">
          <Clock3 className="size-4" /> YOUR LEARNING REMINDER
        </div>
        <h2 id="countdown-title" className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Make time to start something useful
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          This personal reminder is not a guaranteed price expiry or a real campaign deadline.
        </p>
        {expired ? (
          <div className="mt-7 rounded-2xl border border-primary/20 bg-primary-soft p-6 font-bold text-accent-foreground">
            Join the community to get started.
          </div>
        ) : (
          <div className="mt-7 flex items-center justify-center gap-2 sm:gap-4" aria-label={`${hours} hours, ${minutes} minutes, ${seconds} seconds remaining`}>
            <TimeBox value={hours} label="Hours" />
            <span className="pb-1 text-2xl font-black text-primary">:</span>
            <TimeBox value={minutes} label="Minutes" />
            <span className="pb-1 text-2xl font-black text-primary">:</span>
            <TimeBox value={seconds} label="Seconds" />
          </div>
        )}
        {!expired && (
          <div className="mx-auto mt-3 grid max-w-[21rem] grid-cols-3 text-[0.62rem] font-extrabold tracking-[0.16em] text-muted-foreground sm:max-w-[25rem]">
            <span>HOURS</span><span>MINUTES</span><span>SECONDS</span>
          </div>
        )}
      </div>
    </section>
  );
}

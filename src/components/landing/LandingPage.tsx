import { useEffect, useRef, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  Check,
  Gift,
  GraduationCap,
  Headphones,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { landingQueryOptions } from "@/lib/landing-data";
import { recordTrackingEvent } from "@/lib/tracking";
import { canLoadPixel, trackPageView, trackViewContent } from "@/lib/meta-pixel";
import type { LandingContent, RuntimeConfig } from "@/lib/default-content";
import { ConversionLink, WhatsAppIcon } from "@/components/landing/ConversionLink";
import { LogoMarquee } from "@/components/landing/LogoMarquee";
import { Countdown } from "@/components/landing/Countdown";

const benefitIcons = [BookOpenCheck, Headphones, Users];

function HeroStart({ text }: { text: string }) {
  const parts = text.split(/(CHATGPT PLUS)/i);
  return parts.map((part, index) =>
    part.toUpperCase() === "CHATGPT PLUS" ? (
      <span key={index} className="text-primary">{part}</span>
    ) : (
      part
    ),
  );
}

function Header({ content, runtime }: { content: LandingContent; runtime: RuntimeConfig }) {
  return (
    <header className="border-b border-border/70 bg-background/95">
      <div className="mx-auto grid min-h-[4.5rem] max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between px-4 sm:px-6 lg:px-8">
        <a href="/" className="flex min-w-0 items-center gap-2.5" aria-label="AI Subscription Masterclass home">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="size-5" />
          </span>
          <span className="max-w-40 text-[0.7rem] font-extrabold leading-tight tracking-tight text-foreground sm:max-w-none sm:text-sm">
            AI SUBSCRIPTION <span className="text-primary">MASTERCLASS</span>
          </span>
        </a>
        <ConversionLink
          url={content.cta_url}
          label="JOIN NOW"
          location="hero"
          runtime={runtime}
          compact
          className="hidden sm:inline-flex"
        />
      </div>
    </header>
  );
}

function Hero({ content, runtime }: { content: LandingContent; runtime: RuntimeConfig }) {
  return (
    <section className="relative overflow-hidden bg-background px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 size-80 rounded-full bg-primary-soft/70 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 size-80 rounded-full bg-highlight/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.18fr_0.82fr] lg:gap-16">
        <div className="min-w-0">
          <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-primary/20 bg-primary-soft px-3 py-2 text-[0.61rem] font-extrabold tracking-[0.09em] text-accent-foreground sm:text-[0.68rem]">
            <Sparkles className="size-3.5 shrink-0" />
            {content.badge}
          </div>
          <h1 className="text-[2rem] font-extrabold leading-[1.13] tracking-normal wrap-anywhere text-foreground sm:text-5xl sm:leading-[1.1] lg:text-[3.5rem]">
            <HeroStart text={content.headline_start} />{" "}
            <span className="my-1 inline rounded-lg bg-highlight px-2 py-0.5 box-decoration-clone text-highlight-foreground">
              {content.headline_highlight}
            </span>{" "}
            {content.headline_end}
          </h1>
          <p className="mt-6 max-w-2xl text-[0.95rem] leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {content.supporting_text}
          </p>
          <div className="mt-7 flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <ConversionLink url={content.cta_url} label={content.cta_text} location="hero" runtime={runtime} />
            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
              <ShieldCheck className="size-5 shrink-0 text-primary" />
              Practical learning. Supportive community.
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground">
            <span className="flex items-center gap-1.5"><Check className="size-4 text-primary" /> Step-by-step lessons</span>
            <span className="flex items-center gap-1.5"><Check className="size-4 text-primary" /> Beginner friendly</span>
            <span className="flex items-center gap-1.5"><Check className="size-4 text-primary" /> Reselling insights</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:mx-0">
          <div aria-hidden="true" className="absolute -inset-3 rotate-2 rounded-[2rem] bg-highlight/65" />
          <div className="relative overflow-hidden rounded-[1.75rem] bg-foreground p-6 text-background shadow-(--shadow-soft) sm:p-8">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-background/10 px-3 py-1.5 text-[0.63rem] font-extrabold tracking-[0.13em] text-background">
                FEATURED TRAINING
              </span>
              <BadgeCheck className="size-6 text-highlight" />
            </div>
            <div className="mt-9 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-background p-3 shadow-sm sm:size-20">
                <img src="/logos/chatgpt.svg" alt="ChatGPT logo" width="64" height="64" className="size-full object-contain" />
              </div>
              <div>
                <p className="text-sm font-medium text-background/70">OPENAI</p>
                <p className="mt-1 text-xl font-extrabold tracking-normal sm:text-3xl">ChatGPT <span className="text-highlight">Plus</span></p>
              </div>
            </div>
            <div className="my-7 h-px bg-background/15" />
            <p className="text-xs font-extrabold tracking-[0.14em] text-background/65">LEARN HOW TO ACCESS IT</p>
            <div className="mt-3 inline-flex max-w-full wrap-anywhere rounded-xl bg-highlight px-4 py-3 text-xl font-extrabold tracking-tight text-highlight-foreground sm:text-2xl">
              {content.headline_highlight}
            </div>
            <p className="mt-5 text-sm leading-6 text-background/70">
              Clear video guidance, practical support and insights into other affordable AI subscriptions.
            </p>
          </div>
          <div className="relative mx-auto -mt-3 flex w-fit max-w-full items-center gap-2 sm:absolute sm:-bottom-5 sm:-right-5 sm:mt-0 rounded-xl border border-border bg-card px-4 py-3 text-xs font-extrabold text-foreground shadow-(--shadow-card) sm:-right-5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-bonus-soft text-bonus"><Gift className="size-4" /></span>
            3 exclusive bonuses included
          </div>
        </div>
      </div>
    </section>
  );
}

function Benefits({ content }: { content: LandingContent }) {
  return (
    <section id="training" className="bg-secondary/45 px-4 py-16 sm:px-6 sm:py-24 lg:px-8" aria-labelledby="benefits-title">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-extrabold tracking-[0.18em] text-primary">BUILT FOR PRACTICAL LEARNING</span>
          <h2 id="benefits-title" className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-foreground sm:text-4xl">
            {content.benefits_heading}
          </h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
            Everything is designed to help you learn, ask questions and explore your next opportunity.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {content.benefits.map((benefit, index) => {
            const Icon = benefitIcons[index] || BookOpenCheck;
            return (
              <article key={benefit.title} className="rounded-2xl border border-border bg-card min-w-0 wrap-anywhere p-6 shadow-(--shadow-card) transition-transform duration-200 hover:-translate-y-1 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary-dark"><Icon className="size-6" /></span>
                  <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" strokeWidth={3} /></span>
                </div>
                <h3 className="mt-6 text-lg font-extrabold leading-6 tracking-tight text-foreground">{benefit.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{benefit.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Bonuses({ content, runtime }: { content: LandingContent; runtime: RuntimeConfig }) {
  return (
    <section className="bg-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] bg-bonus px-5 py-10 text-bonus-foreground shadow-(--shadow-soft) sm:px-10 sm:py-14 lg:px-16">
        <div aria-hidden="true" className="absolute -right-20 -top-24 size-72 rounded-full border-[45px] border-bonus-foreground/8" />
        <div className="relative grid items-center gap-9 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-bonus-foreground/12 px-3 py-2 text-[0.65rem] font-extrabold tracking-[0.13em]">
              <Gift className="size-4" /> INCLUDED FOR MEMBERS
            </span>
            <h2 className="mt-5 wrap-anywhere text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">{content.bonuses_heading}</h2>
            <p className="mt-4 text-sm leading-6 text-bonus-foreground/75">
              Go beyond subscriptions with extra practical skills for building and promoting your digital services.
            </p>
          </div>
          <div className="space-y-3">
            {content.bonuses.map((bonus, index) => (
              <div key={bonus} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-bonus-foreground/15 bg-bonus-foreground/10 p-4 sm:p-5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-highlight text-sm font-extrabold text-highlight-foreground">{index + 1}</span>
                <p className="min-w-0 wrap-anywhere text-sm font-extrabold leading-5 tracking-normal sm:text-base">{bonus}</p>
                <Check className="ml-auto size-5 shrink-0 text-highlight" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-6xl justify-center">
        <ConversionLink url={content.cta_url} label={content.cta_text} location="middle" runtime={runtime} variant="outline" />
      </div>
    </section>
  );
}

function FinalCta({ content, runtime }: { content: LandingContent; runtime: RuntimeConfig }) {
  return (
    <section className="bg-primary-soft px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-4xl text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-(--shadow-button)"><WhatsAppIcon className="size-7" /></span>
        <h2 className="mt-6 wrap-anywhere text-3xl font-extrabold leading-tight tracking-[-0.04em] text-foreground sm:text-5xl">{content.final_heading}</h2>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{content.final_text}</p>
        <ConversionLink url={content.cta_url} label={content.cta_text} location="footer" runtime={runtime} className="mt-8" />
        <p className="mt-5 flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground">
          Take the first step today <ArrowRight className="size-4 text-primary" />
        </p>
      </div>
    </section>
  );
}

function ConsentBanner({ runtime, onChoice }: { runtime: RuntimeConfig; onChoice: () => void }) {
  const [choice, setChoice] = useState<string | null>(null);
  useEffect(() => {
    setChoice(window.localStorage.getItem("ai_masterclass_meta_consent"));
  }, []);
  if (runtime.consent_mode !== "required" || choice || !runtime.pixel_enabled) return null;

  const choose = (value: "accepted" | "declined") => {
    window.localStorage.setItem("ai_masterclass_meta_consent", value);
    setChoice(value);
    onChoice();
  };

  return (
    <aside className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-h-[calc(100dvh-1.5rem)] max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-4 shadow-(--shadow-soft) sm:p-5" aria-label="Privacy choices">
      <p className="text-sm font-extrabold text-foreground">Your privacy, your choice</p>
      <p className="mt-1.5 text-xs leading-5 text-muted-foreground">Allow Meta Pixel to measure page activity and WhatsApp click intent from this site. Declining keeps the Pixel off.</p>
      <div className="mt-4 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
        <Button onClick={() => choose("accepted")} className="h-auto min-h-11 whitespace-normal rounded-lg bg-primary px-4 text-xs font-extrabold text-primary-foreground hover:bg-primary-dark">Allow measurement</Button>
        <Button variant="outline" onClick={() => choose("declined")} className="h-auto min-h-11 whitespace-normal rounded-lg border border-border bg-background px-4 text-xs font-extrabold text-foreground hover:bg-secondary">Decline</Button>
      </div>
    </aside>
  );
}

export function LandingPage() {
  const { data } = useSuspenseQuery(landingQueryOptions);
  const { content, runtime } = data;
  const viewContentRef = useRef<HTMLDivElement>(null);
  const [consentVersion, setConsentVersion] = useState(0);

  useEffect(() => {
    void recordTrackingEvent("page_view");
  }, []);

  useEffect(() => {
    trackPageView(runtime);
  }, [runtime, consentVersion]);

  useEffect(() => {
    const target = viewContentRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          trackViewContent(runtime, "AI Subscription Masterclass");
          void recordTrackingEvent("view_content", "middle");
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [runtime, consentVersion]);

  if (!data.published) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md text-center"><GraduationCap className="mx-auto size-10 text-primary" /><h1 className="mt-5 text-2xl font-extrabold">This training page is currently unavailable</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Please check back later.</p></div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header content={content} runtime={runtime} />
      <main>
        {content.show_hero && <Hero content={content} runtime={runtime} />}
        {content.show_logos && <LogoMarquee />}
        {content.show_countdown && <Countdown durationMinutes={content.countdown_minutes} />}
        <div ref={viewContentRef}><Benefits content={content} /></div>
        <Bonuses content={content} runtime={runtime} />
        <FinalCta content={content} runtime={runtime} />
      </main>
      <footer className="bg-foreground px-4 py-7 text-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p className="text-xs font-extrabold">AI SUBSCRIPTION MASTERCLASS</p>
          <p className="max-w-2xl text-[0.65rem] leading-5 text-background/60">Educational training only. AI platform names and marks belong to their respective owners. Platform pricing and availability may change.</p>
        </div>
      </footer>
      <ConsentBanner runtime={runtime} onChoice={() => setConsentVersion((value) => value + 1)} />
    </div>
  );
}

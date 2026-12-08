import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

export function AdminCard({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("rounded-2xl border border-border bg-card p-5 shadow-(--shadow-card) sm:p-6", className)}>{children}</section>;
}

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>{eyebrow && <p className="mb-2 text-[0.65rem] font-extrabold tracking-[0.15em] text-primary">{eyebrow}</p>}<h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p></div>
      {action}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="block"><span className="mb-2 block text-xs font-extrabold text-foreground">{label}</span>{children}{hint && <span className="mt-1.5 block text-[0.68rem] leading-5 text-muted-foreground">{hint}</span>}</label>;
}

export function AdminInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("min-h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15 disabled:opacity-60", props.className)} />;
}

export function AdminTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn("min-h-24 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15", props.className)} />;
}

export function AdminButton({ children, variant = "primary", loading, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger"; loading?: boolean }) {
  return <button {...props} disabled={props.disabled || loading} className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-55", variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary-dark", variant === "secondary" && "border border-border bg-background text-foreground hover:bg-secondary", variant === "danger" && "bg-destructive text-destructive-foreground hover:opacity-90", className)}>{loading && <LoaderCircle className="size-4 animate-spin" />}{children}</button>;
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (checked: boolean) => void; label: string; description?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background p-4">
      <div><p className="text-xs font-extrabold text-foreground">{label}</p>{description && <p className="mt-1 text-[0.68rem] leading-5 text-muted-foreground">{description}</p>}</div>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-primary" : "bg-muted")}><span className={cn("absolute top-1 size-5 rounded-full bg-card shadow-sm transition-transform", checked ? "translate-x-6" : "translate-x-1")} /></button>
    </div>
  );
}

export function EmptyConnection() {
  return <AdminCard><h2 className="text-lg font-extrabold">External Supabase is not connected</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Add your project URL and publishable key to the environment, run db/schema.sql, create an administrator, then reload this page. No mock administrative data is being used.</p></AdminCard>;
}

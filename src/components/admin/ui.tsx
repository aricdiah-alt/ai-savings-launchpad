import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

export function AdminCard({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("min-w-0 max-w-full wrap-anywhere rounded-2xl border border-border bg-card p-4 shadow-(--shadow-card) sm:p-6", className)}>{children}</section>;
}

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 wrap-anywhere">{eyebrow && <p className="mb-2 text-[0.65rem] font-extrabold tracking-[0.15em] text-primary">{eyebrow}</p>}<h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p></div>
      {action && <div className="grid w-full min-w-0 shrink-0 sm:w-auto">{action}</div>}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="block min-w-0"><span className="mb-2 block text-xs font-extrabold text-foreground">{label}</span>{children}{hint && <span className="mt-1.5 block text-[0.68rem] leading-5 text-muted-foreground">{hint}</span>}</label>;
}

export function AdminInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("min-h-11 w-full min-w-0 max-w-full rounded-xl border border-input bg-background px-3.5 text-base text-foreground sm:text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15 disabled:opacity-60", props.className)} />;
}

export function AdminTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn("min-h-24 w-full min-w-0 max-w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-base leading-6 sm:text-sm text-foreground outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15", props.className)} />;
}

export function AdminButton({ children, variant = "primary", loading, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger"; loading?: boolean }) {
  return <Button {...props} disabled={props.disabled || loading} className={cn("inline-flex h-auto min-h-11 max-w-full items-center justify-center gap-2 whitespace-normal rounded-xl px-4 py-2.5 text-xs font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-55", variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary-dark", variant === "secondary" && "border border-border bg-background text-foreground hover:bg-secondary", variant === "danger" && "bg-destructive text-destructive-foreground hover:opacity-90", className)}>{loading && <LoaderCircle className="size-4 animate-spin" />}{children}</Button>;
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (checked: boolean) => void; label: string; description?: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-background p-4">
      <div className="min-w-0"><p className="text-xs font-extrabold text-foreground">{label}</p>{description && <p className="mt-1 text-[0.68rem] leading-5 text-muted-foreground">{description}</p>}</div>
      <Button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cn("relative h-11 w-12 shrink-0 rounded-full p-0 shadow-none transition-colors", checked ? "bg-primary" : "bg-muted")}><span className={cn("absolute left-0 top-3 size-5 rounded-full bg-card shadow-sm transition-transform", checked ? "translate-x-6" : "translate-x-1")} /></Button>
    </div>
  );
}

export function EmptyConnection() {
  return <AdminCard><h2 className="text-lg font-extrabold">External Supabase is not connected</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Add your project URL and publishable key to the environment, run db/schema.sql, create an administrator, then reload this page. No mock administrative data is being used.</p></AdminCard>;
}

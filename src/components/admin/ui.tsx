import { useState, type FormEvent, type ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const inputCls =
  "h-10 w-full border border-input bg-background px-3 text-sm outline-hidden transition-colors focus:border-bronze disabled:opacity-50";

export const smallBtn =
  "inline-flex min-h-9 items-center justify-center gap-1.5 border border-input bg-background px-3 text-[0.68rem] font-normal uppercase tracking-[0.16em] transition-colors hover:border-espresso hover:bg-espresso hover:text-background disabled:pointer-events-none disabled:opacity-40";

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="text-[0.68rem] font-normal uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

export function Panel({
  title,
  hint,
  action,
  children,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="min-w-0">
          <h1 className="text-3xl md:text-4xl">{title}</h1>
          {hint ? <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  onSubmit,
  submitLabel = "Save",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  onSubmit: () => void;
  submitLabel?: string;
  children: ReactNode;
}) {
  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
  }
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-normal">{title}</DialogTitle>
          <DialogDescription className={description ? "" : "sr-only"}>
            {description ?? title}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          {children}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-luxe-outline min-h-10 px-5">
              Cancel
            </button>
            <button type="submit" className="btn-luxe min-h-10 px-5">
              {submitLabel}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Asks for a second click before removing something. */
export function DeleteButton({ onDelete, label = "Delete" }: { onDelete: () => void; label?: string }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <button
      type="button"
      onBlur={() => setConfirming(false)}
      onClick={() => (confirming ? onDelete() : setConfirming(true))}
      className={cn(
        smallBtn,
        confirming
          ? "border-destructive bg-destructive text-destructive-foreground hover:border-destructive hover:bg-destructive"
          : "text-destructive hover:border-destructive hover:bg-destructive hover:text-destructive-foreground",
      )}
    >
      {confirming ? "Confirm?" : label}
    </button>
  );
}

export function Pill({ tone, children }: { tone: "gold" | "muted" | "blush" | "dark"; children: ReactNode }) {
  const tones = {
    gold: "bg-gold/25 text-espresso",
    muted: "bg-muted text-muted-foreground",
    blush: "bg-blush/60 text-espresso",
    dark: "bg-espresso text-background",
  };
  return (
    <span
      className={cn(
        "inline-block px-2.5 py-1 text-[0.62rem] font-normal uppercase tracking-[0.16em] whitespace-nowrap",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

/** Tick-box group for choosing several items, such as the services in a package. */
export function CheckList({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="grid max-h-48 gap-x-4 gap-y-1.5 overflow-y-auto border border-input bg-background p-3 sm:grid-cols-2">
      {options.map((o) => (
        <label key={o.id} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-(--bronze)"
            checked={value.includes(o.id)}
            onChange={(e) =>
              onChange(e.target.checked ? [...value, o.id] : value.filter((v) => v !== o.id))
            }
          />
          <span className="min-w-0 truncate">{o.label}</span>
        </label>
      ))}
    </div>
  );
}

export const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

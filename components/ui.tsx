"use client";
import * as DM from "@radix-ui/react-dropdown-menu";
import * as DG from "@radix-ui/react-dialog";
import { Check, FileText, MoreHorizontal, Sheet, X } from "lucide-react";
import { forwardRef, type ReactNode, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost"; size?: "sm" | "md" | "icon" };
/** Menus and dialogs anchor to the button, so it has to pass its ref on. */
export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button({ variant = "secondary", size = "md", className, ...p }, ref) {
  return <button ref={ref} type="button" {...p} className={cn("inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md text-[13px] font-medium transition-[background,color,opacity,transform] active:scale-[.98] disabled:pointer-events-none disabled:opacity-40",
    variant === "primary" && "bg-accent text-on-accent hover:opacity-90", variant === "secondary" && "border bg-surface hover:bg-sunken", variant === "ghost" && "text-muted hover:bg-sunken hover:text-ink",
    size === "sm" && "h-8 px-2.5", size === "md" && "h-9 px-3.5", size === "icon" && "h-8 w-8", className)} />;
});

export type Item = { label: string; onSelect: () => void; checked?: boolean; hint?: string };
export function Menu({ trigger, items, label, align = "end" }: { trigger?: ReactNode; items: Item[]; label: string; align?: "start" | "end" }) {
  return (
    <DM.Root>
      <DM.Trigger asChild>{trigger ?? <Button variant="ghost" size="icon" aria-label={label}><MoreHorizontal size={16} /></Button>}</DM.Trigger>
      <DM.Portal>
        <DM.Content align={align} sideOffset={6} className="z-50 min-w-[190px] max-w-[280px] rounded-lg border bg-surface p-1 shadow-pop">
          {items.map((i) => (
            <DM.Item key={i.label} onSelect={i.onSelect} className="flex cursor-pointer items-center justify-between gap-4 rounded-sm px-2.5 py-2 text-[13px] outline-none data-[highlighted]:bg-sunken">
              <span>{i.label}{i.hint && <span className="block text-[12px] text-muted">{i.hint}</span>}</span>
              {i.checked && <Check size={14} className="text-accent" />}
            </DM.Item>
          ))}
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  );
}

export function Sheet_({ open, onClose, title, children, side = "right" }: { open: boolean; onClose: () => void; title: string; children: ReactNode; side?: "right" | "left" }) {
  return (
    <DG.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DG.Portal>
        <DG.Overlay className="fixed inset-0 z-40 bg-black/30" />
        <DG.Content aria-describedby={undefined} className={cn("fixed inset-y-0 z-50 flex w-full flex-col overflow-y-auto bg-surface shadow-pop", side === "right" ? "right-0 max-w-[460px] border-l" : "left-0 max-w-[264px] border-r")}>
          <div className="flex items-center justify-between px-5 pt-4">
            <DG.Title className={side === "left" ? "sr-only" : "h-display text-[22px]"}>{title}</DG.Title>
            <DG.Close asChild><Button variant="ghost" size="icon" aria-label="Close" className="ml-auto"><X size={16} /></Button></DG.Close>
          </div>
          {children}
        </DG.Content>
      </DG.Portal>
    </DG.Root>
  );
}

export const FileIcon = ({ name }: { name: string }) => (/\.(csv|xlsx)$/.test(name) ? <Sheet size={15} className="shrink-0 text-muted" /> : <FileText size={15} className="shrink-0 text-muted" />);
export const Monogram = ({ name, size = 32 }: { name: string; size?: number }) => (
  <span aria-hidden style={{ width: size, height: size, fontSize: size * 0.46 }} className="grid shrink-0 place-items-center rounded-full border bg-sunken font-serif text-ink">{name[0]}</span>
);
export function Page({ title, sub, action, children, wide }: { title: string; sub?: string; action?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn("mx-auto w-full px-5 pb-20 pt-8 sm:px-8 lg:pt-12", wide ? "max-w-[1120px]" : "max-w-[960px]")}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="h-display text-[32px] leading-tight">{title}</h1>{sub && <p className="mt-1 text-muted">{sub}</p>}</div>
        {action}
      </header>
      {children}
    </div>
  );
}
export function Tabs<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="flex max-w-full gap-5 overflow-x-auto border-b" role="tablist">
      {options.map((o) => (
        <button key={o} role="tab" aria-selected={o === value} onClick={() => onChange(o)} className={cn("-mb-px whitespace-nowrap border-b-[1.5px] pb-2.5 pt-1 text-[13px] transition-colors", o === value ? "border-ink font-medium text-ink" : "border-transparent text-muted hover:text-ink")}>{o}</button>
      ))}
    </div>
  );
}
export function Empty({ title, hint, action }: { title: string; hint: string; action?: ReactNode }) {
  return <div className="px-6 py-16 text-center"><p className="h-display text-[22px]">{title}</p><p className="mx-auto mt-1 max-w-sm text-muted">{hint}</p>{action && <div className="mt-4 flex justify-center">{action}</div>}</div>;
}

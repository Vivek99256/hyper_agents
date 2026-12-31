"use client";
import * as DM from "@radix-ui/react-dropdown-menu";
import { Check, ChevronsUpDown } from "lucide-react";
import { Fragment } from "react";
import { ERPS } from "@/lib/erp";
import { yearLabel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useStore } from "./store";

export const Logo = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className="shrink-0"><rect width="22" height="22" rx="7" fill="rgb(var(--accent))" /><path d="M6.5 15.5 11 6l4.5 9.5M8.7 12.5h4.6" stroke="rgb(var(--on-accent))" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** The design's workspace switcher: here it chooses the institute, academic year and term every answer is about. */
export function ScopeSwitcher({ rail }: { rail: boolean }) {
  const { session, scope, setScope } = useStore();
  const institute = session.institutes.find((i) => i.id === scope.instituteId) ?? session.institutes[0];
  const terms = session.terms.filter((t) => t.institute_id === scope.instituteId && t.syear === scope.syear);
  const term = terms.find((t) => t.id === scope.termId);
  // the only year of a G2G organisation is not a choice, and it can run longer than its name says
  const year = session.erp === "g2g" && session.years.length < 2 ? "" : yearLabel(scope.syear);
  const termFor = (instituteId: number, syear: number) => session.terms.find((t) => t.institute_id === instituteId && t.syear === syear)?.id ?? null;
  const groups = [
    { title: ERPS[session.erp].place, items: session.institutes.map((i) => ({ key: i.id, label: i.name, on: i.id === institute.id, pick: () => setScope({ ...scope, instituteId: i.id, termId: termFor(i.id, scope.syear) }) })) },
    { title: "Academic year", items: (year ? session.years : []).map((y) => ({ key: y, label: yearLabel(y), on: y === scope.syear, pick: () => setScope({ ...scope, syear: y, termId: termFor(scope.instituteId, y) }) })) },
    { title: "Term", items: terms.map((t) => ({ key: t.id, label: t.title, on: t.id === scope.termId, pick: () => setScope({ ...scope, termId: t.id }) })) },
  ].filter((g) => g.items.length);
  const hide = rail ? "hidden xl:block" : "";
  return (
    <DM.Root>
      <DM.Trigger asChild>
        <button aria-label={["Agent", institute.name, `${year} ${term?.title ?? ""}`.trim()].filter(Boolean).join(" · ")} className={cn("flex w-full items-center gap-2.5 rounded-md px-1.5 py-1 text-left hover:bg-sunken", rail && "justify-center xl:justify-start")}>
          <Logo />
          <span className={cn("min-w-0 flex-1", hide)}><span className="block text-[14px] font-medium leading-tight">Agent</span><span className="block truncate text-[11px] text-muted">{institute.name}</span>{year && <span className="block truncate text-[11px] font-medium text-ink">{year}{term ? ` · ${term.title}` : ""}</span>}</span>
          <ChevronsUpDown size={13} className={cn("shrink-0 text-muted", rail && "hidden xl:block")} />
        </button>
      </DM.Trigger>
      <DM.Portal>
        <DM.Content align="start" sideOffset={6} className="z-[60] max-h-[70vh] w-[248px] overflow-y-auto rounded-lg border bg-surface p-1 shadow-pop">
          {groups.map((g) => (
            <Fragment key={g.title}>
              <DM.Label className="label px-2.5 pb-1 pt-2.5">{g.title}</DM.Label>
              {g.items.map((i) => (
                <DM.Item key={i.key} onSelect={i.pick} className="flex cursor-pointer items-center justify-between gap-3 rounded-sm px-2.5 py-1.5 text-[13px] outline-none data-[highlighted]:bg-sunken">
                  <span className="truncate">{i.label}</span>{i.on && <Check size={14} className="shrink-0 text-accent" />}
                </DM.Item>
              ))}
            </Fragment>
          ))}
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  );
}

"use client";
import { Download } from "lucide-react";
import { useState } from "react";
import type { Block, Change, PermissionBlock } from "@/lib/types";
import { ActionCard } from "./action";
import { DocumentCard } from "./document";
import { CountUp } from "./motion";
import { Button } from "./ui";

/** The place of a line in its list: each comes a little after the one before, and a long list is not kept waiting. */
const nth = (i: number) => ({ "--i": Math.min(i, 12) }) as React.CSSProperties;

/** A cell starting with = + - @ would run as a formula in a spreadsheet. */
const cell = (v: unknown) => { const s = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
const csv = (name: string, rows: unknown[][]) => {
  const url = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = `${name}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** A long text, such as the title of a task, takes three lines at most: the columns after it stay in view. The CSV has all of it. */
const shown = (v: unknown) => (typeof v === "string" && v.length > 45 ? <span title={v} className="line-clamp-3 min-w-[240px] whitespace-normal">{v}</span> : (v as string | number | null) ?? "-");

/** `live`: the answer is arriving now, so its figures count up. */
export function BlockView({ block, onChange, live }: { block: Exclude<Block, PermissionBlock>; onChange?: (patch: Change) => void; live?: boolean }) {
  const [all, setAll] = useState(false);
  if (block.kind === "action") return <ActionCard block={block} onChange={onChange} />;
  if (block.kind === "document") return <DocumentCard title={block.title} html={block.html} />;
  if (block.kind === "stats") return (
    // two in a row on a phone, four on a wide screen; the last row is always filled
    <dl className="card flex flex-wrap gap-px overflow-hidden bg-line">
      {block.items.map((i, n) => <div key={i.label} className="min-w-[calc(50%-1px)] flex-1 bg-surface px-4 py-3.5 transition-colors duration-300 hover:bg-accent-soft/60 sm:min-w-[calc(25%-1px)]"><div className="rise" style={nth(n * 2)}><dt className="label">{i.label}</dt><dd className="mt-1 text-[22px] font-medium leading-tight tracking-[-.01em] tabular-nums"><CountUp value={String(i.value)} live={live} /></dd></div></div>)}
    </dl>
  );
  if (block.kind === "bars") {
    const max = Math.max(1, ...block.items.map((i) => i.value));
    return (
      <figure className="card p-4">
        <figcaption className="label">{block.title}</figcaption>
        <ul className="mt-3 space-y-2.5">{block.items.map((i, n) => (
          <li key={i.label} className="rise group" style={nth(n)}>
            <div className="flex justify-between gap-3 text-[13px]"><span className="truncate">{i.label}</span><span className="tabular-nums">{i.display}</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-sunken"><div className="grow h-full rounded-full bg-gradient-to-r from-accent/70 to-accent transition-[filter] group-hover:brightness-110" style={{ width: `${(Math.max(0, i.value) / max) * 100}%`, ...nth(n) }} /></div>
          </li>
        ))}</ul>
      </figure>
    );
  }
  const rows = all ? block.rows : block.rows.slice(0, 10);
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-2">
        <span className="label">{block.title} · {block.rows.length} {block.rows.length === 1 ? "row" : "rows"}</span>
        <Button variant="ghost" size="sm" onClick={() => csv(block.title, [block.columns, ...block.rows])}><Download size={14} />CSV</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-[13px] tabular-nums">
          <thead><tr className="border-b text-left text-muted">{block.columns.map((c) => <th key={c} className="px-4 py-2 font-medium">{c}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="rise border-b transition-colors last:border-0 hover:bg-accent-soft/50" style={nth(i)}>{r.map((v, j) => <td key={j} className="px-4 py-2">{shown(v)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {block.rows.length > 10 && <button onClick={() => setAll(!all)} className="w-full border-t py-2 text-[12px] text-muted hover:text-ink">{all ? "Show first 10" : `Show all ${block.rows.length}`}</button>}
    </div>
  );
}

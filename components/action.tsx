"use client";
import { AlertTriangle, Check, Printer } from "lucide-react";
import { useRef, useState } from "react";
import { erpHeader } from "@/lib/erp";
import type { ActionBlock, Change, Field, Option } from "@/lib/types";
import { Receipt } from "./receipt";
import { Button } from "./ui";
import { cn } from "@/lib/utils";

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const option = (o: Option) => (typeof o === "string" ? { value: o, label: o } : o);
/** The choice made for one person of a "rows" field is kept under "field:person". */
const rowKey = (f: Field, id: number) => `${f.name}:${id}`;
/** Puts a value where the ERP expects it: "items.0.quantity" is the quantity of the first item. */
function put(into: Record<string, any>, path: string, value: unknown) {
  const keys = path.split("."), last = keys.pop()!;
  keys.reduce((at, key) => (at[key] ??= {}), into)[last] = value;
}

/** A change the agent prepared. It reaches the ERP only when the person presses the confirm button. */
export function ActionCard({ block, onChange }: { block: ActionBlock; onChange?: (patch: Change) => void }) {
  const [values, setValues] = useState<Record<string, string>>(() => block.sent ?? Object.fromEntries(block.fields.flatMap((f) => (f.rows ? f.rows.map((r) => [rowKey(f, r.id), r.value]) : [[f.name, f.value]]))));
  const [error, setError] = useState("");
  const sending = useRef(false);
  const [receipt, setReceipt] = useState(false);
  const open = !block.state && !!onChange;
  const shown = block.fields.filter((f) => !f.when || f.when.includes(values[f.on ?? "payment_mode"]));
  const summed = shown.filter((f) => f.sum);
  const total = summed.reduce((t, f) => t + f.sum! * (Number(values[f.name]) || 0), 0);

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending.current || !onChange) return;
    const missing = shown.flatMap((f) => (f.required ? f.rows ?? [] : []).filter((r) => !values[rowKey(f, r.id)])).length;
    if (missing) return setError(`Choose for the other ${missing} in the list first.`);
    sending.current = true; setError("");
    const payload: Record<string, any> = structuredClone(block.fixed ?? {});
    for (const f of shown) {
      if (f.rows) {
        payload[f.name] = f.rows.filter((r) => values[rowKey(f, r.id)]).map((r) => ({ [f.idKey ?? "id"]: r.id, [f.valueKey ?? "value"]: values[rowKey(f, r.id)] }));
        continue;
      }
      const raw = values[f.name]?.trim();
      if (!raw && !(f.clear && f.value)) continue;
      put(payload, f.name, raw && f.type === "number" ? Number(raw) : raw);
    }
    onChange({ state: "sending", sent: values });
    try {
      const res = await fetch("/api/action", { method: "POST", headers: { ...erpHeader(block.scope?.erp ?? "he"), "Content-Type": "application/json" }, body: JSON.stringify({ action: block.action, id: block.id, payload, scope: block.scope }) });
      const json = await res.json();
      const message = json.message ?? json.error?.message ?? "", receiptId = json.receiptId;
      if (res.ok) { onChange({ state: "done", result: message, receiptId, page: json.page }); if (receiptId) setReceipt(true); }
      // a refusal saved nothing and can be corrected; a server failure may or may not have saved
      else if (res.status < 500) { onChange({ state: undefined }); setError(message || "Not saved. Check the form and try again."); }
      else onChange({ state: "unknown" });
    } catch {
      onChange({ state: "unknown" });
    } finally {
      sending.current = false;
    }
  };

  const field = "mt-1 block w-full rounded-md border bg-canvas px-3 py-2 text-[14px] focus:border-accent/60 disabled:opacity-60";
  return (
    <form onSubmit={confirm} className="card overflow-hidden">
      <div className="border-b px-4 py-3">
        <h3 className="font-medium">{block.title}</h3>
        <dl className="mt-2 grid gap-x-6 gap-y-1 text-[13px] sm:grid-cols-2">
          {block.details.map(([k, v]) => <div key={k} className="flex gap-2"><dt className="shrink-0 text-muted">{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
      <div className={cn("grid gap-3 px-4 py-3 sm:grid-cols-2", !shown.length && "hidden")}>
        {shown.map((f) => {
          const props = { className: field, disabled: !open, required: f.required, value: values[f.name] ?? "", onChange: (e: { target: { value: string } }) => setValues({ ...values, [f.name]: e.target.value }) };
          if (f.type === "rows") return <Rows key={f.name} field={f} values={values} open={open} onChange={(more) => setValues({ ...values, ...more })} />;
          return (
            <label key={f.name} className={cn("text-[13px]", f.type === "textarea" && "sm:col-span-2")}>{f.label}
              {f.type === "select"
                ? <select {...props}>{!f.value && <option value="">Choose…</option>}{f.options!.map(option).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                : f.type === "textarea" ? <textarea rows={3} maxLength={f.max} {...props} />
                : <input type={f.type} min={f.type === "number" ? 0 : undefined} step={f.type === "number" ? (f.decimal ? "any" : 1) : undefined} maxLength={f.max} {...props} />}
            </label>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t px-4 py-3">
        {summed.length > 0 && <span className="text-[15px]">{block.total ?? "Total to receive"} <b className="font-medium tabular-nums">{rupees(total)}</b></span>}
        {error && <p role="alert" className="w-full text-danger">{error}</p>}
        {block.state === "done" && <p role="status" className="flex items-center gap-2 text-accent"><Check size={15} />{block.result}</p>}
        {block.state === "done" && block.receiptId && <Button size="sm" className="ml-auto" onClick={() => setReceipt(true)}><Printer size={14} />View receipt</Button>}
        {block.state === "cancelled" && <p role="status" className="text-muted">Discarded. Nothing was saved.</p>}
        {block.state === "unknown" && <p role="alert" className="flex items-center gap-2 text-attention"><AlertTriangle size={15} />No answer from the ERP. It may or may not have saved: check the ERP before doing it again.</p>}
        {block.state === "sending" && <p role="status" className="text-muted">Saving…</p>}
        {open && (
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" onClick={() => onChange!({ state: "cancelled" })}>Discard</Button>
            <Button type="submit" variant="primary">{block.confirm}{summed.length > 0 ? ` · ${rupees(total)}` : ""}</Button>
          </div>
        )}
      </div>
      {block.receiptId && block.scope && <Receipt id={block.receiptId} scope={block.scope} open={receipt} onClose={() => setReceipt(false)} />}
    </form>
  );
}

/** One choice for each person of a class, with a way to fill the ones not chosen yet. */
function Rows({ field: f, values, open, onChange }: { field: Field; values: Record<string, string>; open: boolean; onChange: (more: Record<string, string>) => void }) {
  const options = f.options!.map(option);
  const left = f.rows!.filter((r) => !values[rowKey(f, r.id)]);
  return (
    <fieldset className="min-w-0 sm:col-span-2" disabled={!open}>
      <legend className="text-[13px]">{f.label} · {options.map((o) => `${f.rows!.filter((r) => values[rowKey(f, r.id)] === o.value).length} ${o.label.toLowerCase()}`).join(", ")}{left.length > 0 && `, ${left.length} not chosen`}</legend>
      {open && left.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{options.map((o) => <Button key={o.value} size="sm" onClick={() => onChange(Object.fromEntries(left.map((r) => [rowKey(f, r.id), o.value])))}>{left.length === f.rows!.length ? "All" : "The rest"} {o.label.toLowerCase()}</Button>)}</div>}
      <ul className="mt-2 max-h-[320px] divide-y overflow-y-auto rounded-md border">
        {f.rows!.map((r) => (
          <li key={r.id} className="flex items-center gap-3 px-3 py-1.5 text-[13px]">
            <span className="min-w-0 flex-1 truncate">{r.label}{r.note && <span className="text-muted"> · {r.note}</span>}</span>
            <span role="radiogroup" aria-label={r.label} className="flex gap-1">{options.map((o) => (
              <label key={o.value} className={cn("relative cursor-pointer rounded-md border px-2 py-0.5 has-[:focus-visible]:ring-2", values[rowKey(f, r.id)] === o.value ? "border-accent bg-accent text-on-accent" : "text-muted hover:bg-sunken")}>
                <input type="radio" className="sr-only" name={rowKey(f, r.id)} checked={values[rowKey(f, r.id)] === o.value} onChange={() => onChange({ [rowKey(f, r.id)]: o.value })} />{o.label}
              </label>
            ))}</span>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

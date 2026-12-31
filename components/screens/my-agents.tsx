"use client";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ERPS } from "@/lib/erp";
import type { UserAgent } from "@/lib/types";
import { useStore } from "../store";
import { Button, Monogram, Sheet_ } from "../ui";

const blank: UserAgent = { id: "", name: "", role: "", instructions: "", tools: ["erp_help"], prompts: [] };

/** Agents the user has made, and the form to make one. */
export function MyAgents() {
  const s = useStore();
  const [editing, setEditing] = useState<UserAgent | null>(null);
  const [removing, setRemoving] = useState("");
  return (
    <section className="mb-10">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="label">Yours</h2>
        <Button variant="primary" onClick={() => setEditing(blank)}><Plus size={15} />Create agent</Button>
      </div>
      {s.agents.length === 0 ? <p className="card p-4 text-muted">You have not made an agent yet. Give one a name and say what it should do.</p> : (
        <ul className="card divide-y">
          {s.agents.map((a) => (
            <li key={a.id} className="px-4 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <Monogram name={a.name} size={28} />
                <span className="min-w-0 flex-1"><span className="block font-medium">{a.name}</span><span className="block truncate text-[12px] text-muted">{a.role || a.instructions}</span></span>
                <Button size="sm" onClick={() => s.newChat(a)}>Use</Button>
                <Button variant="ghost" size="icon" aria-label={`Edit ${a.name}`} onClick={() => setEditing(a)}><Pencil size={14} /></Button>
                <Button variant="ghost" size="icon" aria-label={`Delete ${a.name}`} onClick={() => setRemoving(a.id)}><Trash2 size={14} /></Button>
              </div>
              {a.prompts.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{a.prompts.map((p) => <button key={p} onClick={() => { s.newChat(a); s.ask(p, a); }} className="rounded-full border px-3 py-1 text-[12px] text-muted hover:bg-sunken hover:text-ink">{p}</button>)}</div>}
              {removing === a.id && (
                <div role="alertdialog" aria-label="Delete agent" className="mt-3 flex flex-wrap items-center gap-2 rounded-md border border-attention/40 p-3 text-[13px]">
                  <span className="flex-1">Delete {a.name}? This cannot be undone.</span>
                  <Button size="sm" onClick={async () => { await s.deleteAgent(a.id); setRemoving(""); }}>Delete</Button>
                  <Button variant="ghost" size="sm" autoFocus onClick={() => setRemoving("")}>Cancel</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <Sheet_ open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Edit agent" : "Create agent"}>{editing && <Form agent={editing} done={() => setEditing(null)} />}</Sheet_>
    </section>
  );
}

function Form({ agent, done }: { agent: UserAgent; done: () => void }) {
  const s = useStore();
  const { example } = ERPS[s.session.erp];
  const [a, setA] = useState(agent);
  const [prompts, setPrompts] = useState([0, 1, 2].map((i) => agent.prompts[i] ?? ""));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = "mt-1 block w-full rounded-md border bg-canvas px-3 py-2 text-[14px] placeholder:text-muted focus:border-accent/60";
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    const failed = await s.saveAgent({ ...a, prompts: prompts.map((p) => p.trim()).filter(Boolean) });
    if (failed) { setError(failed); setBusy(false); } else done();
  };
  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-4 px-5 pb-5 pt-3">
      <label className="text-[13px]">Name<input required maxLength={40} value={a.name} onChange={(e) => setA({ ...a, name: e.target.value })} placeholder={example.name} className={field} /></label>
      <label className="text-[13px]">Role (optional)<input maxLength={60} value={a.role} onChange={(e) => setA({ ...a, role: e.target.value })} placeholder={example.role} className={field} /></label>
      <label className="text-[13px]">What should it do?<textarea required maxLength={1500} rows={5} value={a.instructions} onChange={(e) => setA({ ...a, instructions: e.target.value })} placeholder={example.task} className={field} /></label>
      <fieldset>
        <legend className="text-[13px]">What can it use?</legend>
        <p className="mt-1 text-[12px] text-muted">For anything not chosen here it asks you first. Changes only fill in a form; nothing is saved until you press confirm, and your ERP rights still apply.</p>
        <div className="mt-2 divide-y rounded-md border">
          {s.modules.map((m) => {
            const lookups = Object.entries(m.tools), changes = Object.entries(m.changes);
            const chosen = [...lookups, ...changes].filter(([key]) => a.tools.includes(key)).length;
            const set = (keys: string[], on: boolean) => setA({ ...a, tools: on ? [...new Set([...a.tools, ...keys])] : a.tools.filter((t) => !keys.includes(t)) });
            const box = ([key, label]: [string, string]) => <label key={key} className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={a.tools.includes(key)} onChange={(e) => set([key], e.target.checked)} />{label}</label>;
            return (
              <details key={m.key} open={s.modules.length <= 2 || undefined}>
                <summary className="flex cursor-pointer items-center gap-2 px-3 py-2 text-[13px] hover:bg-sunken"><span className="flex-1">{m.title}</span><span className="text-[12px] text-muted">{chosen ? `${chosen} of ${lookups.length + changes.length}` : "None"}</span></summary>
                <div className="space-y-2 px-3 pb-3 pt-1">
                  {lookups.length > 1 && <button type="button" className="text-[12px] text-accent" onClick={() => set(lookups.map(([k]) => k), !lookups.every(([k]) => a.tools.includes(k)))}>{lookups.every(([k]) => a.tools.includes(k)) ? "Clear all lookups" : "Choose all lookups"}</button>}
                  {lookups.map(box)}
                  {changes.length > 0 && <p className="label pt-1">Can add or change</p>}
                  {changes.map(box)}
                </div>
              </details>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-[13px]">Ready questions (optional)</legend>
        {prompts.map((p, i) => <input key={i} aria-label={`Ready question ${i + 1}`} maxLength={200} value={p} onChange={(e) => setPrompts(prompts.map((x, j) => (j === i ? e.target.value : x)))} className={field} />)}
      </fieldset>
      {error && <p role="alert" className="text-danger">{error}</p>}
      <Button type="submit" variant="primary" className="mt-auto w-full" disabled={busy}>{busy ? "Saving…" : "Save agent"}</Button>
    </form>
  );
}

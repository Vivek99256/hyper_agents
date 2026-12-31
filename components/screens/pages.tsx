"use client";
import { Folder, Plus } from "lucide-react";
import { useState } from "react";
import { ERPS } from "@/lib/erp";
import { useStore } from "../store";
import { Button, Empty, Menu, Monogram, Page } from "../ui";
import { Answer, places } from "./chat";
import { MyAgents } from "./my-agents";

export function Agents() {
  const s = useStore();
  const [find, setFind] = useState("");
  const modules = s.modules.filter((m) => m.agents.length);
  const found = modules.filter((m) => find.toLowerCase().split(/\s+/).every((w) => JSON.stringify([m.title, m.about, m.agents]).toLowerCase().includes(w)));
  return (
    <Page title="Agents" sub="Nothing is added or changed until you confirm it.">
      <MyAgents />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="label">Ready made</h2>
        {modules.length > 1 && <input type="search" aria-label="Find a module or agent" placeholder="Find a module or agent" value={find} onChange={(e) => setFind(e.target.value)} className="w-full rounded-md border bg-surface px-3 py-1.5 text-[13px] placeholder:text-muted focus:border-accent/60 sm:w-[260px]" />}
      </div>
      {modules.length === 0 && <p className="card p-4 text-muted">None for your ERP rights yet. You can still ask general questions, or how to do a task.</p>}
      {modules.length > 0 && found.length === 0 && <p className="text-muted">Nothing found for “{find}”.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {found.flatMap((m) => m.agents.map((a) => (
          <article key={`${m.key} ${a.name}`} className="card flex flex-col p-4">
            <div className="flex items-center gap-3"><Monogram name={a.name} /><div><h3 className="font-medium">{a.name}</h3><p className="text-[12px] text-muted">{[...new Set([m.title, a.role])].join(" · ")}</p></div></div>
            <p className="mt-3 text-muted">{a.blurb}</p>
            <ul className="mt-3 list-disc space-y-1 pl-4 text-[13px]">{a.can.map((c) => <li key={c}>{c}</li>)}</ul>
            <div className="mt-auto space-y-1.5 pt-4">{a.prompts.map((p) => <Button key={p} size="sm" className="h-auto w-full justify-start whitespace-normal py-2 text-left" onClick={() => { s.newChat(); s.ask(p, null); }}>{p}</Button>)}</div>
          </article>
        )))}
      </div>
    </Page>
  );
}

export function Work() {
  const s = useStore();
  const [open, setOpen] = useState("");
  return (
    <Page title="My work" sub={`Answers you saved. Kept in this browser tab only, because they can contain ${ERPS[s.session.erp].records} details.`}>
      {s.saved.length === 0 ? <Empty title="Nothing saved" hint="Use the bookmark under an answer to keep it here." /> : (
        <div className="card divide-y overflow-hidden">
          {s.saved.map((w) => (
            <div key={w.id}>
              <div className="flex items-center gap-2 pr-3">
                <button className="row min-w-0 flex-1" aria-expanded={open === w.id} onClick={() => setOpen(open === w.id ? "" : w.id)}><span className="min-w-0 flex-1 truncate">{w.title}</span><span className="text-[12px] text-muted">{new Date(w.at).toLocaleString("en-IN")}</span></button>
                <Button variant="ghost" size="sm" onClick={() => s.unsave(w.id)}>Remove</Button>
                <Menu label={`Project of ${w.title}`} items={places(s, w)} />
              </div>
              {open === w.id && <div className="border-t p-4"><Answer m={w.message} title={w.title} saved /></div>}
            </div>
          ))}
        </div>
      )}
    </Page>
  );
}

/** Conversations and saved answers grouped by what they are for. */
export function Projects() {
  const s = useStore();
  const [name, setName] = useState("");
  const [renaming, setRenaming] = useState({ id: "", name: "" });
  const [removing, setRemoving] = useState("");
  const [open, setOpen] = useState("");
  const input = "min-w-0 flex-1 rounded-md border bg-surface px-3 py-1.5 text-[14px] placeholder:text-muted focus:border-accent/60";
  return (
    <Page title="Projects" sub="Work grouped by what it is for. Kept in this browser tab only, like the conversations in it.">
      <form className="mb-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { s.saveProject(name.trim()); setName(""); } }}>
        <input aria-label="Name of the new project" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder={ERPS[s.session.erp].example.project} className={input} />
        <Button type="submit" variant="primary" disabled={!name.trim()}><Plus size={15} />Create project</Button>
      </form>
      {s.projects.length === 0 ? <Empty title="No projects yet" hint="Create one, then put a conversation into it from the menu at the top of that conversation." /> : (
        <div className="card divide-y overflow-hidden">
          {s.projects.map((p) => {
            const chats = s.chats.filter((c) => c.project === p.id), answers = s.saved.filter((w) => w.project === p.id), n = chats.length + answers.length;
            return (
              <section key={p.id} aria-label={p.name}>
                <button className="row" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? "" : p.id)}><Folder size={15} className="shrink-0 text-muted" /><span className="min-w-0 flex-1 truncate font-medium">{p.name}</span><span className="text-[12px] text-muted">{n === 0 ? "Empty" : n === 1 ? "1 item" : `${n} items`}</span></button>
                {open === p.id && (
                  <div className="space-y-3 border-t px-4 py-3 text-[13px]">
                    {n > 0 && <ul>{[...chats.map((c) => ({ id: c.id, title: c.title, kind: "Conversation", go: () => s.openChat(c.id) })), ...answers.map((w) => ({ id: w.id, title: w.title, kind: "Saved answer", go: () => s.go("work") }))].map((x) => (
                      <li key={x.id} className="flex items-center gap-2"><button onClick={x.go} className="flex min-w-0 flex-1 items-baseline gap-3 py-1.5 text-left hover:text-accent"><span className="truncate">{x.title}</span><span className="shrink-0 text-[12px] text-muted">{x.kind}</span></button><Button variant="ghost" size="sm" onClick={() => s.move(x.id)}>Take out</Button></li>
                    ))}</ul>}
                    {renaming.id === p.id ? (
                      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (renaming.name.trim()) s.saveProject(renaming.name.trim(), p.id); setRenaming({ id: "", name: "" }); }}>
                        <input autoFocus aria-label="New name" maxLength={60} value={renaming.name} onChange={(e) => setRenaming({ id: p.id, name: e.target.value })} className={input} /><Button type="submit" size="sm">Save name</Button>
                      </form>
                    ) : removing === p.id ? (
                      <div role="alertdialog" aria-label="Delete project" className="flex flex-wrap items-center gap-2 rounded-md border border-attention/40 p-3">
                        <span className="flex-1">Delete {p.name}? Its conversations and saved answers stay.</span>
                        <Button size="sm" onClick={() => { s.deleteProject(p.id); setRemoving(""); }}>Delete</Button>
                        <Button variant="ghost" size="sm" autoFocus onClick={() => setRemoving("")}>Cancel</Button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => s.newChat(undefined, p.id)}><Plus size={14} />New conversation here</Button>
                        <Button variant="ghost" size="sm" onClick={() => setRenaming({ id: p.id, name: p.name })}>Rename</Button>
                        <Button variant="ghost" size="sm" onClick={() => setRemoving(p.id)}>Delete</Button>
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </Page>
  );
}

export function Settings() {
  const s = useStore();
  return (
    <Page title="Settings">
      <div className="card divide-y">
        <div className="row"><span className="flex-1">Signed in as</span><span className="text-muted">{s.session.user.name} · {s.session.user.profile}</span></div>
        <div className="row"><span className="flex-1">ERP</span><span className="text-muted">{ERPS[s.session.erp].name} · {s.session.institutes.find((i) => i.id === s.scope.instituteId)?.name}</span></div>
        <div className="row"><span className="flex-1">Appearance</span><Button size="sm" onClick={() => s.setDark(!s.dark)}>{s.dark ? "Use light mode" : "Use dark mode"}</Button></div>
        <div className="row"><span className="flex-1">Model</span><span className="text-muted">Runs on the ERP server with Ollama. Nothing is sent to the internet.</span></div>
        <div className="row"><span className="flex-1">Records</span><span className="text-muted">Changes only after you confirm</span></div>
      </div>
    </Page>
  );
}

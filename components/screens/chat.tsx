"use client";
import { motion } from "framer-motion";
import { ArrowUpRight, Bookmark, Check, Copy, ShieldQuestion } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { Message, PermissionBlock } from "@/lib/types";
import { BlockView } from "../blocks";
import { Composer } from "../composer";
import { DocumentCard } from "../document";
import { EASE } from "../motion";
import { useStore, type Store } from "../store";
import { Spark, Thinking, useReveal } from "../thinking";
import { Button, Empty, Menu, type Item } from "../ui";

/** The model and the guides use **bold**; nothing else of Markdown is shown. */
export const Words = ({ text }: { text: string }) => <>{text.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <b key={i} className="font-medium">{p}</b> : p))}</>;

/** Words, with any ``` code in them set apart; a finished HTML page is shown as the page. */
function Reply({ text: raw, writing }: { text: string; writing: boolean }) {
  // a page written without its ``` fence is still a page
  const start = raw.includes("```") ? -1 : raw.search(/<(!doctype html|html|style)\b/i);
  const end = raw.lastIndexOf(">") + 1;
  const text = start >= 0 && end > start ? `${raw.slice(0, start)}\`\`\`html\n${raw.slice(start, end)}\`\`\`${raw.slice(end)}` : raw;
  return (
    <div className="space-y-4" aria-live="polite">
      {text.split("```").map((part, i, all) => {
        if (i % 2 === 0) return part.trim() ? <p key={i} className={cn("whitespace-pre-wrap text-[15px] leading-7", writing && i === all.length - 1 && "caret")}><Words text={part.trim()} /></p> : null;
        const language = part.match(/^[a-z]*/i)![0].toLowerCase();
        const code = part.slice(language.length).replace(/^\n/, "");
        const open = i === all.length - 1 && writing;
        return language === "html" && !open
          ? <DocumentCard key={i} title="Design" html={code} />
          : <pre key={i} className="card max-h-[320px] overflow-auto p-4 text-[12px] leading-5"><code>{code}</code></pre>;
      })}
    </div>
  );
}

/** Menu lines that put a conversation or a saved answer in a project, or take it out again. */
export const places = (s: Store, x: { id: string; project?: string }): Item[] => s.projects.length
  ? s.projects.map((p) => ({ label: x.project === p.id ? `Take out of ${p.name}` : `Move to ${p.name}`, checked: x.project === p.id, onSelect: () => s.move(x.id, x.project === p.id ? undefined : p.id) }))
  : [{ label: "Move to project", hint: "Create a project first", onSelect: () => s.go("projects") }];

export function Chat() {
  const s = useStore();
  const box = useRef<HTMLDivElement>(null);
  const messages = s.chat?.messages ?? [];
  // the newest question and as much of its answer as fits below it, however tall a form or table is, until the reader takes over
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const follow = () => {
      const question = [...el.querySelectorAll<HTMLElement>("[data-question]")].at(-1);
      el.scrollTop = question ? Math.min(el.scrollHeight, question.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 24) : 0;
    };
    const observer = new ResizeObserver(follow);
    observer.observe(el.firstElementChild!);
    const stop = () => observer.disconnect();
    const taken = ["wheel", "touchmove", "pointerdown", "keydown"];
    taken.forEach((e) => el.addEventListener(e, stop, { passive: true }));
    return () => { stop(); taken.forEach((e) => el.removeEventListener(e, stop)); };
  }, [s.chat?.id, messages.length]);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b bg-surface/60 px-4">
        <h1 className="min-w-0 flex-1 truncate text-[13px] font-medium">{s.project && <span className="text-muted">{s.project.name} / </span>}{s.agent && <span className="text-accent">{s.agent.name} · </span>}{s.chat?.title ?? "New conversation"}</h1>
        <Menu label="Conversation options" items={[{ label: "New conversation", onSelect: () => s.newChat(s.agent, s.project?.id) }, { label: "My work", onSelect: () => s.go("work") }, ...(s.chat ? places(s, s.chat) : [])]} />
      </div>
      <div ref={box} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[680px] space-y-8 px-5 py-8">
          {messages.length === 0 && <Empty title="A quiet page" hint="Ask a question or hand over a goal. Figures, tables and forms appear here." />}
          {messages.map((m, i) => m.role === "user"
            ? <motion.div key={m.id} data-question initial={{ opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EASE }} className="ml-auto w-fit max-w-[85%] origin-bottom-right whitespace-pre-wrap rounded-2xl rounded-br-md border border-accent/15 bg-accent-soft px-4 py-2.5 shadow-soft">{m.content}</motion.div>
            : <Answer key={m.id} m={m} title={messages[i - 1]?.content ?? "Answer"} latest={i === messages.length - 1} />)}
        </div>
      </div>
      {/* the same box as on the home screen: it travels down here when the first question is sent */}
      <motion.div layoutId="composer" layout="position" transition={{ duration: 0.55, ease: EASE }} className="mx-auto w-full max-w-[680px] px-4 pb-4"><Composer compact placeholder="Reply, or ask for a change…" /></motion.div>
    </div>
  );
}

export function Answer({ m, title, saved, latest }: { m: Message; title: string; saved?: boolean; latest?: boolean }) {
  const s = useStore();
  const { shown, complete } = useReveal(m.content, !!m.busy);
  const [live] = useState(!!m.busy); // seen arriving, not read back from earlier
  const working = m.busy && !m.content;
  const writing = !!m.content && (m.busy || !complete);
  return (
    <div className="space-y-5">
      {working && <Thinking steps={m.steps ?? []} />}
      {!working && !!m.steps?.length && (
        <details className="text-[13px] text-muted">
          <summary className="cursor-pointer select-none hover:text-ink">{m.steps.length} {m.steps.length > 1 ? "steps" : "step"} completed</summary>
          <ul className="mt-2 space-y-1 border-l pl-3">{m.steps.map((x, i) => <li key={i} className="flex items-center gap-2"><Check size={13} />{x}</li>)}</ul>
        </details>
      )}
      {m.content && <Reply text={shown} writing={writing} />}
      {complete && m.blocks?.map((b, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.55, ease: EASE, delay: i * 0.12 }}>
          {b.kind === "permission"
            ? !saved && <Permission block={b} messageId={m.id} />
            : <BlockView block={b} live={live} onChange={saved ? undefined : (patch) => s.patchBlock(m.id, i, patch)} />}
        </motion.div>
      ))}
      {complete && (m.insight?.trim() || (m.busy && m.insight === "")) && <AgentView text={m.insight?.trim() ?? ""} writing={!!m.busy} />}
      {complete && latest && !m.busy && !saved && !!m.suggestions?.length && (
        <div role="group" aria-label="Ask next" className="flex flex-wrap gap-2">
          {m.suggestions.map((x, i) => (
            <button key={x.text} type="button" disabled={s.busy} onClick={() => s.ask(x.text)} style={{ "--i": i + 2 } as React.CSSProperties} className="rise lift group inline-flex items-center gap-1.5 rounded-full border bg-surface px-3.5 py-1.5 text-[13px] disabled:opacity-40">
              {x.label}<ArrowUpRight size={13} aria-hidden className="text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
            </button>
          ))}
        </div>
      )}
      {m.error && <p role="alert" className="text-danger">{m.error}</p>}
      {complete && !m.busy && m.content && (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" aria-label="Copy answer" onClick={() => navigator.clipboard?.writeText([m.content, m.insight?.trim()].filter(Boolean).join("\n\n")).then(() => s.toast("Answer copied"), () => s.toast("Copy is blocked here"))}><Copy size={15} /></Button>
          {!saved && <Button variant="ghost" size="icon" aria-label="Save to My work" onClick={() => s.save(title, m)}><Bookmark size={15} /></Button>}
        </div>
      )}
    </div>
  );
}

/** What the model makes of the records: "- " lines are drawn as a list, and each line comes in as it is written. */
function AgentView({ text, writing }: { text: string; writing: boolean }) {
  const parts: { list: boolean; lines: string[] }[] = [];
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const item = /^[-•*]\s+(.*)$/.exec(line);
    const last = parts.at(-1);
    if (item && last?.list) last.lines.push(item[1]);
    else parts.push({ list: !!item, lines: [item ? item[1] : line] });
  }
  return (
    <section aria-label="Agent's view" aria-live="polite" className="rise sheen rounded-xl border border-accent/25 bg-gradient-to-br from-accent-soft via-surface to-surface p-4 shadow-soft">
      <h3 className="flex items-center gap-2 text-[13px] font-medium"><Spark size={15} className={writing ? undefined : "[animation:none]"} />Agent’s view</h3>
      {parts.length === 0 && (
        <div role="status" className="mt-3 space-y-2"><span className="sr-only">Reading what is shown above…</span><div className="skeleton h-3 w-[92%]" /><div className="skeleton h-3 w-[78%]" /><div className="skeleton h-3 w-[56%]" /></div>
      )}
      <div className="mt-2.5 space-y-2.5 text-[14px] leading-6">
        {parts.map((p, i) => p.list
          ? <ul key={i} className="space-y-1.5">{p.lines.map((l, n) => <li key={n} className="rise flex gap-2.5"><span aria-hidden className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><span><Words text={l} /></span></li>)}</ul>
          : <p key={i} className="rise"><Words text={p.lines[0]} /></p>)}
      </div>
      {!writing && <p className="rise mt-3 text-[12px] text-muted">Written by the offline model from what is shown above. Check it before acting on it.</p>}
    </section>
  );
}

function Permission({ block, messageId }: { block: PermissionBlock; messageId: string }) {
  const s = useStore();
  return (
    <div role="group" aria-label="Permission needed" className="rounded-lg border border-attention/40 bg-surface p-4">
      <p className="flex items-center gap-2 font-medium"><ShieldQuestion size={16} className="text-attention" />Allow “{block.label}”?</p>
      <p className="mt-1 text-[13px] text-muted">Your own ERP rights still apply, and nothing is saved without your confirmation.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="primary" size="sm" disabled={s.busy} onClick={() => s.allow(messageId, block, false)}>Allow once</Button>
        <Button size="sm" disabled={s.busy} onClick={() => s.allow(messageId, block, true)}>Always allow for this agent</Button>
      </div>
    </div>
  );
}

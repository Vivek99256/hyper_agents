"use client";
import { ArrowRight, Check } from "lucide-react";
import type { ActionBlock, Chat } from "@/lib/types";
import { useStore } from "../store";
import { Empty, Page } from "../ui";

/** Every change an agent prepared in this tab's conversations. */
export function actionsOf(chats: Chat[]) {
  return chats.flatMap((c) => c.messages.flatMap((m) => (m.blocks ?? []).flatMap((b, i) => (b.kind === "action" ? [{ key: `${m.id}-${i}`, chat: c, block: b }] : []))));
}

const status = (b: ActionBlock) => (!b.state ? "Needs you" : b.state === "done" ? "Done" : b.state === "cancelled" ? "Discarded" : b.state === "sending" ? "Saving" : "Check ERP");

export function ActionRows({ items }: { items: ReturnType<typeof actionsOf> }) {
  const s = useStore();
  return (
    <div className="card divide-y overflow-hidden">
      {items.map(({ key, chat, block }) => {
        const who = (block.details.find(([k]) => k === "Student") ?? block.details[0])?.[1];
        const waiting = !block.state || block.state === "unknown";
        return (
          <button key={key} onClick={() => s.openChat(chat.id)} className="row">
            {block.state === "done" ? <Check size={14} className="shrink-0 text-muted" aria-hidden /> : <span aria-hidden className={waiting ? "mx-[3px] h-2 w-2 shrink-0 rounded-full bg-attention ring-4 ring-attention/15" : "mx-[3px] h-2 w-2 shrink-0 rounded-full border-[1.5px] border-muted"} />}
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{block.title}{who ? ` · ${who}` : ""}</span><span className="block truncate text-[13px] text-muted">{block.result ?? chat.title}</span></span>
            <span className={waiting ? "text-[13px] font-medium text-attention" : "text-[13px] text-muted"}>{status(block)}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Tasks() {
  const s = useStore();
  const all = actionsOf(s.chats);
  return (
    <Page title="Tasks" sub="Changes your agents prepared in this browser tab. Nothing is saved until you confirm it.">
      {all.length === 0 ? <Empty title="Nothing waiting" hint="Ask an agent to add or change something and it appears here." /> : <ActionRows items={all} />}
    </Page>
  );
}

export function Activity() {
  const s = useStore();
  return (
    <Page title="Activity" sub="Conversations in this browser tab, newest first.">
      {s.chats.length === 0 ? <Empty title="Nothing yet" hint="What you ask appears here." /> : (
        <ul className="divide-y border-y">
          {s.chats.map((c) => (
            <li key={c.id}><button onClick={() => s.openChat(c.id)} className="flex w-full items-center gap-4 py-3 text-left hover:text-accent">
              <span className="w-16 shrink-0 text-[12px] tabular-nums text-muted">{new Date(c.at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</span>
              <span className="min-w-0 flex-1 truncate"><b className="font-medium">{c.agent?.name ?? "Auto"}</b> · {c.title}</span><ArrowRight size={13} className="text-muted" />
            </button></li>
          ))}
        </ul>
      )}
    </Page>
  );
}

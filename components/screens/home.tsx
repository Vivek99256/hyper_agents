"use client";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Composer } from "../composer";
import { useStore } from "../store";
import { Monogram } from "../ui";
import { ActionRows, actionsOf } from "./work-lists";

/** One from each module first, so a home with many modules shows its range. */
const spread = <T,>(lists: T[][], most: number) => lists.flatMap((l) => l.map((item, at) => ({ item, at }))).sort((a, b) => a.at - b.at).slice(0, most).map((x) => x.item);

export function Home() {
  const s = useStore();
  const waiting = actionsOf(s.chats).filter((x) => !x.block.state || x.block.state === "unknown");
  const chips = spread(s.modules.map((m) => m.chips), 5);
  const agents = spread(s.modules.map((m) => m.agents), 4);
  const [hello, setHello] = useState("Hello");
  useEffect(() => { const h = new Date().getHours(); setHello(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"); }, []);
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-20 pt-10 sm:px-8 lg:pt-[11vh]">
      <h1 className="h-display text-center text-[34px] leading-[1.15] sm:text-[44px]">{hello}, {s.session.user.name.split(" ")[0]}.</h1>
      <p className="mt-2 text-center text-[15px] text-muted">{waiting.length ? `${waiting.length} ${waiting.length > 1 ? "changes need" : "change needs"} your decision. ` : ""}What shall we work on?</p>
      <div className="mt-7"><Composer /></div>
      <div className="mt-3 flex min-h-[34px] flex-wrap justify-center gap-2">
        {chips.map((c) => <button key={c.label} onClick={() => s.setDraft(c.text)} className="rounded-full border px-3 py-1.5 text-[13px] text-muted transition-colors hover:bg-surface hover:text-ink">{c.label}</button>)}
      </div>
      {waiting.length > 0 && <section className="mt-14"><Head title="Needs you" action="All tasks" onClick={() => s.go("tasks")} /><ActionRows items={waiting.slice(0, 4)} /></section>}
      <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-8">
        <section>
          <Head title="Recent conversations" />
          <ul className="divide-y border-y">
            {s.chats.length === 0 && <li className="py-3 text-muted">Nothing yet.</li>}
            {s.chats.slice(0, 4).map((c) => <li key={c.id}><button onClick={() => s.openChat(c.id)} className="block w-full truncate py-3 text-left hover:text-accent">{c.title}</button></li>)}
          </ul>
        </section>
        <section>
          <Head title="Specialists" action="Discover" onClick={() => s.go("agents")} />
          <ul className="divide-y border-y">
            {agents.map((a) => <li key={a.name}><button onClick={() => s.go("agents")} className="flex w-full items-center gap-3 py-[9px] text-left hover:text-accent"><Monogram name={a.name} size={28} /><span className="flex-1 truncate">{a.name}</span><span className="text-[12px] text-muted">{a.role}</span></button></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
const Head = ({ title, action, onClick }: { title: string; action?: string; onClick?: () => void }) => (
  <div className="mb-2.5 flex items-center justify-between"><h2 className="label">{title}</h2>{action && <button onClick={onClick} className="flex items-center gap-1 text-[12px] text-muted hover:text-ink">{action}<ArrowRight size={12} /></button>}</div>
);

"use client";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Composer } from "../composer";
import { EASE } from "../motion";
import { useStore } from "../store";
import { Monogram } from "../ui";
import { ActionRows, actionsOf } from "./work-lists";

/** One from each module first, so a home with many modules shows its range. */
const nth = (i: number) => ({ "--i": i }) as React.CSSProperties;
const spread = <T,>(lists: T[][], most: number) => lists.flatMap((l) => l.map((item, at) => ({ item, at }))).sort((a, b) => a.at - b.at).slice(0, most).map((x) => x.item);

export function Home() {
  const s = useStore();
  const waiting = actionsOf(s.chats).filter((x) => !x.block.state || x.block.state === "unknown");
  const chips = spread(s.modules.map((m) => m.chips), 5);
  const agents = spread(s.modules.map((m) => m.agents), 4);
  const [hello, setHello] = useState("Hello");
  useEffect(() => { const h = new Date().getHours(); setHello(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"); }, []);
  return (
    <div className="relative">
    <div aria-hidden className="ambient pointer-events-none absolute inset-x-0 top-0 h-[460px]" />
    <div className="relative mx-auto w-full max-w-[760px] px-5 pb-20 pt-10 sm:px-8 lg:pt-[9vh]">
      {/* the mark draws itself, one stroke after another */}
      <svg width="38" height="38" viewBox="0 0 24 24" aria-hidden className="unfold mx-auto mb-4 text-accent">
        {["M12 2v20", "M2 12h20", "M5 5l14 14", "M19 5 5 19"].map((d, i) => <path key={d} d={d} pathLength={1} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" className="draw" style={nth(i)} />)}
      </svg>
      <h1 className="h-display text-center text-[36px] leading-[1.12] sm:text-[52px]">
        {`${hello}, ${s.session.user.name.split(" ")[0]}.`.split(" ").map((w, i) => <span key={`${i} ${w}`}><span className="rise inline-block" style={nth(i * 2 + 2)}>{w}</span>{" "}</span>)}
      </h1>
      <p className="rise mt-3 text-center text-[15px] text-muted" style={nth(8)}>{waiting.length ? `${waiting.length} ${waiting.length > 1 ? "changes need" : "change needs"} your decision. ` : ""}What shall we work on?</p>
      <motion.div layoutId="composer" layout="position" transition={{ duration: 0.55, ease: EASE }} className="rise mt-8 [--i:9]"><Composer /></motion.div>
      <div className="mt-4 flex min-h-[34px] flex-wrap justify-center gap-2">
        {chips.map((c, i) => <button key={c.label} onClick={() => s.setDraft(c.text)} style={nth(i + 11)} className="rise lift group inline-flex items-center gap-1.5 rounded-full border bg-surface/80 px-3.5 py-1.5 text-[13px] text-muted hover:text-ink">{c.label}<ArrowUpRight size={13} aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" /></button>)}
      </div>
      {waiting.length > 0 && <section className="mt-14"><Head title="Needs you" action="All tasks" onClick={() => s.go("tasks")} /><ActionRows items={waiting.slice(0, 4)} /></section>}
      <div className="rise mt-12 grid gap-10 md:grid-cols-2 md:gap-6" style={nth(14)}>
        <section>
          <Head title="Recent conversations" />
          <ul className="card divide-y overflow-hidden">
            {s.chats.length === 0 && <li className="px-4 py-3 text-muted">Nothing yet.</li>}
            {s.chats.slice(0, 4).map((c) => <li key={c.id}><button onClick={() => s.openChat(c.id)} className="row group"><span className="min-w-0 flex-1 truncate">{c.title}</span><ArrowRight size={14} aria-hidden className="-translate-x-2 text-accent opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-0 group-hover:opacity-100" /></button></li>)}
          </ul>
        </section>
        <section>
          <Head title="Specialists" action="Discover" onClick={() => s.go("agents")} />
          <ul className="card divide-y overflow-hidden">
            {agents.map((a) => <li key={a.name}><button onClick={() => s.go("agents")} className="row group py-[9px]"><span className="transition-transform duration-300 group-hover:scale-110"><Monogram name={a.name} size={28} /></span><span className="flex-1 truncate">{a.name}</span><span className="text-[12px] text-muted">{a.role}</span></button></li>)}
          </ul>
        </section>
      </div>
    </div>
    </div>
  );
}
const Head = ({ title, action, onClick }: { title: string; action?: string; onClick?: () => void }) => (
  <div className="mb-2.5 flex items-center justify-between"><h2 className="label">{title}</h2>{action && <button onClick={onClick} className="flex items-center gap-1 text-[12px] text-muted hover:text-ink">{action}<ArrowRight size={12} /></button>}</div>
);

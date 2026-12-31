"use client";
import { ArrowUp, ChevronDown, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "./store";
import { Button, Menu } from "./ui";

export function Composer({ placeholder = "Describe what you want done…", compact }: { placeholder?: string; compact?: boolean }) {
  const { draft, ask, stop, busy, agents, agent, pickAgent, models, model, pickModel } = useStore();
  const [text, setText] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (draft.n) { setText(draft.text); area.current?.focus(); } }, [draft.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = () => { if (!text.trim() || busy) return; ask(text.trim()); setText(""); };
  return (
    <div className="rounded-xl border bg-surface shadow-soft transition-colors focus-within:border-accent/60">
      <label className="sr-only" htmlFor="composer">Your request</label>
      <textarea id="composer" ref={area} value={text} rows={compact ? 1 : 3} maxLength={12000} placeholder={placeholder} onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
        className="block w-full resize-none bg-transparent px-4 pt-3.5 text-[15px] placeholder:text-muted focus:outline-none" />
      <div className="flex items-center gap-1 px-2.5 pb-2.5 pt-1">
        <Menu align="start" label="Choose agent" trigger={<Button variant="ghost" size="sm" aria-label={`Choose agent, now ${agent?.name ?? "Auto"}`}>{agent?.name ?? "Auto"}<ChevronDown size={14} /></Button>}
          items={[{ label: "Auto", hint: "Uses whatever the question needs", onSelect: () => pickAgent(undefined), checked: !agent }, ...agents.map((a) => ({ label: a.name, onSelect: () => pickAgent(a), checked: agent?.id === a.id }))]} />
        {models.length > 1 && <Menu align="start" label="Choose model" trigger={<Button variant="ghost" size="sm" aria-label={`Choose model, now ${model}`}>{model}<ChevronDown size={14} /></Button>}
          items={models.map((m) => ({ label: m, onSelect: () => pickModel(m), checked: m === model }))} />}
        {busy
          ? <Button size="icon" className="ml-auto rounded-full" aria-label="Stop" onClick={stop}><Square size={13} /></Button>
          : <Button variant="primary" size="icon" className="ml-auto rounded-full" aria-label="Send" disabled={!text.trim()} onClick={send}><ArrowUp size={16} /></Button>}
      </div>
    </div>
  );
}

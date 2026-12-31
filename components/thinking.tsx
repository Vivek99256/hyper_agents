"use client";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export const Spark = ({ size = 18, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={cn("spark shrink-0 text-accent", className)}>
    <path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

/** What the agent is doing right now, and for how long: the offline model can take a while. */
export function Thinking({ steps }: { steps: string[] }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const now = steps.at(-1) ?? "Thinking";
  return (
    <div role="status" className="space-y-2 text-[13px]">
      {steps.slice(0, -1).map((s, i) => <p key={i} className="rise flex items-center gap-2.5 text-muted"><Check size={14} className="mx-[2px]" />{s}</p>)}
      <p key={now} className="rise flex items-center gap-2.5 text-[14px]">
        <Spark /><span className="shimmer">{now}…</span>
        {seconds > 2 && <span className="text-[12px] tabular-nums text-muted">{seconds}s</span>}
      </p>
      {seconds > 12 && <p className="pl-[28px] text-[12px] text-muted">The model runs on this server, so the first answer can take up to half a minute.</p>}
    </div>
  );
}

/** Words that arrive all at once are shown as if written; history is shown complete. */
export function useReveal(text: string, live: boolean) {
  const [animate] = useState(live);
  const [length, setLength] = useState(animate ? 0 : text.length);
  useEffect(() => {
    if (!animate || length >= text.length) return;
    const t = setTimeout(() => setLength((n) => n + Math.max(2, Math.ceil((text.length - n) / 24))), 18);
    return () => clearTimeout(t);
  }, [animate, length, text.length]);
  return animate ? { shown: text.slice(0, length), complete: length >= text.length } : { shown: text, complete: true };
}

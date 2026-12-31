"use client";
/* The example on the sign-in screen: a question of the chosen ERP is typed, then answered step by step, as the chat does it. */
import { useReducedMotion } from "framer-motion";
import { ArrowUp, Check } from "lucide-react";
import { useEffect, useState } from "react";
import type { ErpKey } from "@/lib/erp";
import { Spark } from "./thinking";

type Example = { ask: string; steps: [string, string]; end: string };
const FIGURES = "Figures and a table, straight from your ERP.";
const FIGURES_GU = "આંકડા અને યાદી, સીધા તમારા ERP માંથી.";
const FORM = "The form is ready. Nothing is saved until you press Confirm.";
// the kind of questions each ERP's checks ask; no figures here, nobody has signed in yet
const EXAMPLES: Record<ErpKey, Example[]> = {
  he: [
    { ask: "How much fee is outstanding?", steps: ["Reading your question", "Read the fee ledger"], end: FIGURES },
    { ask: "આજે કોણ ગેરહાજર છે?", steps: ["સવાલ વાંચું છું", "હાજરી વાંચી"], end: FIGURES_GU },
    { ask: "BCA sem 3 A lecture 2 ni hajri puro", steps: ["Reading your question", "Read the class list"], end: FORM },
  ],
  k12: [
    { ask: "How much was collected last month?", steps: ["Reading your question", "Read the fee collection report"], end: FIGURES },
    { ask: "ધોરણ 5 ના બાકી ફી વાળા વિદ્યાર્થી બતાવો", steps: ["સવાલ વાંચું છું", "ફી ledger વાંચ્યું"], end: FIGURES_GU },
    { ask: "Collect a student's fee", steps: ["Reading your question", "Read what is due"], end: FORM },
  ],
  g2g: [
    { ask: "Who is on leave today?", steps: ["Reading your question", "Read the leave requests"], end: "The names, straight from your ERP." },
    { ask: "મારી કેટલી રજા બાકી છે?", steps: ["સવાલ વાંચું છું", "રજાનું balance વાંચ્યું"], end: "તમારું balance, સીધું તમારા ERP માંથી." },
    { ask: "Mare kale raja joiye chhe", steps: ["Reading your question", "Read your leave balance"], end: FORM },
  ],
};
/* In ticks after the question is typed: the first step, the second, the answer, the next question. */
const [FIRST, SECOND, ANSWER, NEXT] = [6, 24, 46, 110];

function Step({ done, children }: { done: boolean; children: string }) {
  return (
    <p className="flex items-center gap-2.5">
      {done ? <Check size={14} className="shrink-0 text-muted" /> : <Spark size={14} />}
      <span className={done ? "text-muted" : "shimmer"}>{children}</span>
    </p>
  );
}

/** Give it `key={erp}`, so another ERP starts from its own first question. */
export function LoginDemo({ erp }: { erp: ErpKey }) {
  const still = useReducedMotion();
  const list = EXAMPLES[erp];
  const [{ i, t }, setAt] = useState({ i: 0, t: 0 });
  const { ask, steps, end } = list[i];
  const letters = Array.from(ask);
  const over = i === list.length - 1 && t >= letters.length + ANSWER; // plays once and rests on the form
  useEffect(() => {
    if (still || over) return;
    const timer = setTimeout(() => setAt(t >= letters.length + NEXT ? { i: i + 1, t: 0 } : { i, t: t + 1 }), 45);
    return () => clearTimeout(timer);
  }, [i, t, still, over, letters.length]);
  const after = still ? NEXT : t - letters.length;
  const typing = after < 0;

  // as in the chat: typed into the message box, sent, and then answered above it
  return (
    <div aria-hidden className="flex min-h-[272px] flex-col rounded-xl bg-surface p-4 text-ink shadow-pop">
      <div className="flex flex-1 flex-col">
        {typing ? <Spark size={28} className="m-auto opacity-25 [animation:none]" /> : (
          <>
            <p className="ml-auto w-fit max-w-[88%] rounded-xl bg-sunken px-4 py-2.5 text-[15px]">{ask}</p>
            <div className="mt-4 space-y-2 px-1 text-[13px]">
              {after >= FIRST && <Step done={after >= SECOND}>{steps[0]}</Step>}
              {after >= SECOND && <Step done={after >= ANSWER}>{steps[1]}</Step>}
              {after >= ANSWER && <p className="pt-1 text-[14px]">{end}</p>}
            </div>
          </>
        )}
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-xl border py-2 pl-3.5 pr-2 text-[14px]">
        <span className="min-w-0 flex-1 truncate">{typing ? <span className="caret">{letters.slice(0, t).join("")}</span> : <span className="text-muted">Ask anything…</span>}</span>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-on-accent"><ArrowUp size={15} /></span>
      </div>
    </div>
  );
}

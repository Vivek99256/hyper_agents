"use client";
import { motion, MotionConfig } from "framer-motion";
import { AlertCircle, ArrowRight, Eye, EyeOff, GraduationCap, School, ShieldCheck, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ERPS, type ErpKey } from "@/lib/erp";
import type { Session } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LoginDemo } from "./login-demo";
import { EASE } from "./motion";
import { Spark } from "./thinking";
import { Button } from "./ui";

const ICONS = { he: GraduationCap, k12: School, g2g: Users };
// 16px text on a phone, so that iOS does not zoom into the box
const field = "h-11 w-full rounded-md border bg-surface px-3 text-[16px] font-normal transition-[border-color,box-shadow] focus-visible:border-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/15 sm:text-[14px]";

const Wordmark = () => <p className="h-display flex items-center gap-2.5 text-[26px]"><Spark size={20} className="text-current [animation:none]" />Agent</p>;

export function Login({ erps, onSignIn }: { erps: ErpKey[]; onSignIn: (s: Session) => void }) {
  const [erp, setErp] = useState<ErpKey>(erps[0]);
  const [error, setError] = useState("");
  const [code, setCode] = useState(false); // the ERP wants the second step
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const username = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  // the ERP used last on this computer
  useEffect(() => { try { const last = localStorage.getItem("erp") as ErpKey; if (erps.includes(last)) setErp(last); } catch {} }, [erps]);
  // with a mouse and keyboard one can type at once; on touch the keyboard would cover half the page unasked
  useEffect(() => { if (matchMedia("(pointer: fine)").matches) username.current?.focus(); }, []);
  const choose = (k: ErpKey) => { setErp(k); setError(""); setCode(false); };
  const readCaps = (e: React.KeyboardEvent) => setCaps(e.getModifierState("CapsLock"));
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError("");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(form), erp }) });
      const json = await res.json();
      if (res.ok) { try { localStorage.setItem("erp", erp); } catch {} return onSignIn(json); }
      if (json.error?.code) setCode(true);
      else if (res.status === 401 || res.status === 422) password.current?.select(); // ready to type it again
      // the first request for a code is no error
      if (!json.error?.code || code) setError(json.error?.message ?? "Sign in failed.");
    } catch { setError("Cannot reach the server."); }
    setBusy(false);
  };
  const { account, about } = ERPS[erp];
  return (
    <MotionConfig reducedMotion="user">
    <main className="flex min-h-[100dvh] flex-col p-3 lg:grid lg:grid-cols-[1.15fr_1fr]">
      <section aria-label="About Agent" className="relative isolate flex flex-col overflow-hidden rounded-2xl bg-accent p-5 text-on-accent dark:bg-accent-soft dark:text-ink lg:p-10">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="drift absolute -left-24 top-1/3 h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/.16),transparent)]" />
          <div className="drift absolute -bottom-40 right-0 h-[460px] w-[460px] rounded-full bg-[radial-gradient(closest-side,rgb(0_0_0/.22),transparent)] [animation-delay:-7s] [animation-duration:21s]" />
          <div className="turn absolute -right-48 -top-48 lg:-right-36 lg:-top-36"><Spark size={420} className="text-current opacity-[.08] [animation:none]" /></div>
        </div>
        <Wordmark />
        <div className="rise w-full max-w-[460px] pt-4 [--i:2] lg:m-auto lg:py-8">
          <h2 className="h-display text-[30px] leading-[1.05] lg:text-[48px]">Ask your ERP.</h2>
          <p className="mt-1.5 text-[13px] opacity-90 lg:mt-3 lg:text-[15px]">In English or Gujarati, answered by an AI model that runs offline.</p>
          <div className="mt-7 hidden lg:block"><LoginDemo key={erp} erp={erp} /></div>
        </div>
        <p className="hidden items-center gap-2 text-[13px] opacity-90 lg:flex"><ShieldCheck size={16} aria-hidden className="shrink-0" />Nothing changes in the ERP until you press Confirm.</p>
      </section>

      <div className="grid flex-1 place-items-center px-3 py-6 lg:p-6">
        <form onSubmit={submit} className="w-full max-w-[360px] space-y-4">
          <div className="rise pb-2 [--i:3]"><h1 className="h-display text-[38px] leading-tight">Sign in</h1><p className="mt-1 text-muted">Use your ERP account.</p></div>
          {erps.length > 1 && (
            <fieldset className="rise [--i:5]">
              <legend className="mb-1.5 text-[13px] font-medium">ERP</legend>
              <div className="flex gap-2">
                {erps.map((k) => {
                  const Icon = ICONS[k];
                  return (
                    <label key={k} className={cn("relative isolate flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-xl border py-3 text-[13px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent", k === erp ? "border-transparent font-medium" : "bg-surface text-muted hover:border-muted/60 hover:text-ink")}>
                      {k === erp && <motion.span layoutId="erp" transition={{ duration: 0.4, ease: EASE }} aria-hidden className="absolute -inset-px -z-10 rounded-xl border border-accent bg-accent-soft shadow-soft" />}
                      <input type="radio" name="erp" value={k} checked={k === erp} onChange={() => choose(k)} className="sr-only" />
                      <Icon size={18} aria-hidden className={k === erp ? "text-accent" : undefined} />{ERPS[k].name}
                    </label>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[12px] text-muted">{about}</p>
            </fieldset>
          )}
          <label className="rise block text-[13px] font-medium [--i:7]">{account.label}<input ref={username} name="username" type={account.type} required autoComplete="username" autoCapitalize="none" spellCheck={false} className={cn(field, "mt-1.5")} /></label>
          <div className="rise [--i:9]">
            <label htmlFor="password" className="block text-[13px] font-medium">Password</label>
            <div className="relative mt-1.5">
              <input ref={password} id="password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" autoCapitalize="none" spellCheck={false} onKeyDown={readCaps} onKeyUp={readCaps} onBlur={() => setCaps(false)} className={cn(field, "pr-11")} />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow((s) => !s)} className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-sunken hover:text-ink">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
            {caps && <p role="status" className="mt-1.5 text-[12px] text-attention">Caps Lock is on</p>}
          </div>
          {code && <label className="block text-[13px] font-medium">Code from your authenticator app, or a recovery code<input name="code" required autoFocus autoComplete="one-time-code" className={cn(field, "mt-1.5")} /></label>}
          {error && <p role="alert" className="flex items-start gap-2 rounded-md bg-danger/10 px-3 py-2.5 text-[13px] text-danger"><AlertCircle size={15} aria-hidden className="mt-[3px] shrink-0" />{error}</p>}
          <Button type="submit" variant="primary" className="rise group h-11 w-full rounded-xl text-[14px] [--i:11] disabled:opacity-80" disabled={busy}>
            {busy ? <><Spark size={15} className="text-current" />Signing in…</> : <>Sign in<ArrowRight size={15} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" /></>}
          </Button>
        </form>
      </div>
    </main>
    </MotionConfig>
  );
}

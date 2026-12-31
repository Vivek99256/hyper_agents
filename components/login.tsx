"use client";
import { useEffect, useState } from "react";
import { ERPS, type ErpKey } from "@/lib/erp";
import type { Session } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "./ui";

export function Login({ erps, onSignIn }: { erps: ErpKey[]; onSignIn: (s: Session) => void }) {
  const [erp, setErp] = useState<ErpKey>(erps[0]);
  const [error, setError] = useState("");
  const [code, setCode] = useState(false); // the ERP wants the second step
  const [busy, setBusy] = useState(false);
  // the ERP used last on this computer
  useEffect(() => { try { const last = localStorage.getItem("erp") as ErpKey; if (erps.includes(last)) setErp(last); } catch {} }, [erps]);
  const choose = (k: ErpKey) => { setErp(k); setError(""); setCode(false); };
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError("");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(form), erp }) });
      const json = await res.json();
      if (res.ok) { try { localStorage.setItem("erp", erp); } catch {} return onSignIn(json); }
      if (json.error?.code) setCode(true);
      // the first request for a code is no error
      if (!json.error?.code || code) setError(json.error?.message ?? "Sign in failed.");
    } catch { setError("Cannot reach the server."); }
    setBusy(false);
  };
  const field = "mt-1 block w-full rounded-md border bg-surface px-3 py-2 text-[14px]";
  const { account, about } = ERPS[erp];
  return (
    <main className="grid min-h-[100dvh] place-items-center p-5">
      <form onSubmit={submit} className="card w-full max-w-[360px] space-y-4 p-6 shadow-soft">
        <div><h1 className="h-display text-[30px]">Agent</h1><p className="text-muted">Sign in with your ERP account.</p></div>
        {erps.length > 1 && (
          <fieldset>
            <legend className="text-[13px]">ERP</legend>
            <div className="mt-1 flex gap-1 rounded-md border bg-sunken p-1">
              {erps.map((k) => (
                <label key={k} className={cn("relative flex-1 cursor-pointer rounded-sm py-1.5 text-center text-[13px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/60", k === erp ? "bg-surface font-medium shadow-soft" : "text-muted hover:text-ink")}>
                  <input type="radio" name="erp" value={k} checked={k === erp} onChange={() => choose(k)} className="sr-only" />{ERPS[k].name}
                </label>
              ))}
            </div>
            <p className="mt-1.5 text-[12px] text-muted">{about}</p>
          </fieldset>
        )}
        <label className="block text-[13px]">{account.label}<input name="username" type={account.type} required autoComplete="username" className={field} /></label>
        <label className="block text-[13px]">Password<input name="password" type="password" required autoComplete="current-password" className={field} /></label>
        {code && <label className="block text-[13px]">Code from your authenticator app, or a recovery code<input name="code" required autoFocus autoComplete="one-time-code" className={field} /></label>}
        {error && <p role="alert" className="text-danger">{error}</p>}
        <Button type="submit" variant="primary" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
      </form>
    </main>
  );
}

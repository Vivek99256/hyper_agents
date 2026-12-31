"use client";
import { Command } from "cmdk";
import * as DG from "@radix-ui/react-dialog";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Activity, Bot, Folder, Home as HomeIcon, Inbox, ListChecks, LogOut, Menu as MenuIcon, Moon, Plus, Search, Settings as Cog, Sun } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { erpHeader, type ErpKey } from "@/lib/erp";
import { type PermissionBlock, type AgentRef, type Change, type UserAgent, type Chat as ChatT, type Message, type Module, type Project, type Saved, type Scope, type Session, type View } from "@/lib/types";
import { cn } from "@/lib/utils";
import { asSaved } from "./document";
import { Login } from "./login";
import { EASE } from "./motion";
import { Chat } from "./screens/chat";
import { Home } from "./screens/home";
import { Agents, Projects, Settings, Work } from "./screens/pages";
import { ScopeSwitcher } from "./scope";
import { Ctx, type Store } from "./store";
import { Activity as ActivityScreen, Tasks, actionsOf } from "./screens/work-lists";
import { Button, Monogram, Sheet_ } from "./ui";

const nav: [View, string, typeof HomeIcon][] = [["home", "Home", HomeIcon], ["agents", "Agents", Bot], ["tasks", "Tasks", ListChecks], ["projects", "Projects", Folder], ["work", "My work", Inbox], ["activity", "Activity", Activity]];
const uid = () => Math.random().toString(36).slice(2, 10);
const read = <T,>(key: string, fallback: T): T => { try { return JSON.parse(sessionStorage.getItem(key) ?? "") as T; } catch { return fallback; } };

export function App({ erps }: { erps: ErpKey[] }) {
  const [session, setSession] = useState<Session | null>();
  useEffect(() => { fetch("/api/session").then((r) => (r.ok ? r.json() : null)).then(setSession, () => setSession(null)); }, []);
  if (session === undefined) return <div className="space-y-3 p-8" aria-label="Loading"><div className="skeleton h-6 w-48" /><div className="skeleton h-24 w-full max-w-xl" /></div>;
  if (!session) return <Login erps={erps} onSignIn={setSession} />;
  return <Workspace key={session.erp} session={session} onSignedOut={() => setSession(null)} />;
}

function Workspace({ session, onSignedOut }: { session: Session; onSignedOut: () => void }) {
  const [view, setView] = useState<View>("home");
  const { erp } = session, headers = erpHeader(erp);
  // what the tab keeps of one ERP is never shown in another
  const slot = (key: string) => (erp === "he" ? key : `${erp}:${key}`);
  // the chosen institute, year and term survive a reload, like the conversations that were asked under them
  const [scope, setScope] = useState<Scope>(() => {
    const kept = read<Scope | null>(slot("scope"), null);
    return { ...(kept && session.institutes.some((i) => i.id === kept.instituteId) ? kept : { instituteId: session.instituteId, syear: session.syear, termId: session.termId }), erp };
  });
  useEffect(() => { try { sessionStorage.setItem(slot("scope"), JSON.stringify(scope)); } catch {} }, [scope]); // eslint-disable-line react-hooks/exhaustive-deps
  const [chats, setChats] = useState<ChatT[]>(() => read<ChatT[]>(slot("chats"), []).map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m, busy: false, blocks: m.blocks?.map((b) => (b.kind === "action" && b.state === "sending" ? { ...b, state: "unknown" as const } : b)) })) })));
  const [chatId, setChatId] = useState("");
  const [saved, setSaved] = useState<Saved[]>(() => read(slot("saved"), []));
  const [projects, setProjects] = useState<Project[]>(() => read(slot("projects"), []));
  const [place, setPlace] = useState<string>(); // the project the next new conversation goes to
  const [busy, setBusy] = useState(false);
  const [agents, setAgents] = useState<UserAgent[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [picked, setPicked] = useState<AgentRef>();
  const [models, setModels] = useState<string[]>([]);
  const [chosen, setChosen] = useState("");
  const [draft, setDraftState] = useState({ text: "", n: 0 });
  const [dark, setDarkState] = useState(false);
  const [msg, setMsg] = useState("");
  const [palette, setPalette] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const toastT = useRef<ReturnType<typeof setTimeout>>(undefined);

  const go = useCallback((v: View) => { setView(v); setDrawer(false); setPalette(false); }, []);
  const toast = (m: string) => { setMsg(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setMsg(""), 2600); };
  const setDark = (d: boolean) => { setDarkState(d); try { localStorage.setItem("theme", d ? "dark" : "light"); } catch {} };
  useEffect(() => { let t: string | null = null; try { t = localStorage.getItem("theme"); } catch {} setDarkState(t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches); }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  useEffect(() => { try { sessionStorage.setItem(slot("chats"), JSON.stringify(chats.slice(0, 20))); sessionStorage.setItem(slot("saved"), JSON.stringify(saved)); sessionStorage.setItem(slot("projects"), JSON.stringify(projects)); } catch { /* storage full: this tab keeps working from memory */ } }, [chats, saved, projects]); // eslint-disable-line react-hooks/exhaustive-deps

  const signOut = async () => {
    abort.current?.abort();
    await fetch("/api/session", { method: "DELETE", headers }).catch(() => null);
    try { sessionStorage.clear(); } catch {}
    onSignedOut();
  };

  const loadAgents = useCallback(async () => {
    const r = await fetch("/api/agents", { headers: erpHeader(erp) }).catch(() => null);
    if (!r?.ok) return;
    const j = await r.json(); setAgents(j.data ?? []); setModules(j.modules ?? []);
  }, [erp]);
  useEffect(() => { loadAgents(); }, [loadAgents]);
  useEffect(() => {
    try { setChosen(localStorage.getItem("model") ?? ""); } catch {}
    fetch("/api/agents/models", { headers: erpHeader(erp) }).then((r) => (r.ok ? r.json() : null)).then((j) => setModels(j?.data ?? []), () => null);
  }, [erp]);
  // a remembered model that the server no longer offers falls back to the first
  const model = models.includes(chosen) ? chosen : models[0] ?? "";
  const pickModel = (m: string) => { setChosen(m); try { localStorage.setItem("model", m); } catch {} };

  /** Null when saved, else what went wrong. */
  const saveAgent = async ({ id, ...agent }: UserAgent) => {
    const r = await fetch(id ? `/api/agents/${id}` : "/api/agents", { method: id ? "PUT" : "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(agent) }).catch(() => null);
    if (!r?.ok) return (await r?.json().catch(() => null))?.error?.message ?? "Could not save the agent.";
    await loadAgents(); toast("Agent saved");
    return null;
  };
  const deleteAgent = async (id: string) => {
    const r = await fetch(`/api/agents/${id}`, { method: "DELETE", headers }).catch(() => null);
    if (!r?.ok) return toast("Could not delete the agent.");
    await loadAgents(); toast("Agent deleted");
  };

  /** `agent` null means no agent; left out means the one chosen in the composer. `again` rewrites an answer. */
  const ask = async (question: string, withAgent?: AgentRef | null, again?: { messageId: string; allow: string[] }) => {
    if (abort.current) return;
    const controller = new AbortController(); abort.current = controller; setBusy(true);
    const current = view === "chat" && withAgent === undefined ? chats.find((c) => c.id === chatId) : undefined;
    const agent = current ? current.agent : withAgent !== undefined ? withAgent ?? undefined : picked;
    const id = current?.id ?? uid();
    // asking again after a permission replaces that answer instead of repeating the question
    const at = again ? current?.messages.findIndex((m) => m.id === again.messageId) ?? -1 : -1;
    const before = at >= 0 ? current!.messages.slice(0, at) : [...(current?.messages ?? []), { id: uid(), role: "user", content: question } as Message];
    const answer: Message = { id: uid(), role: "assistant", content: "", steps: [], blocks: [], busy: true };
    const history = before.filter((m) => m.content).map(({ role, content, insight, context }) => ({ role, content: [content, insight?.trim()].filter(Boolean).join("\n\n").slice(0, 12000), context })).slice(-6);
    setChats((all) => [{ id, agent: agent && { id: agent.id, name: agent.name }, project: current ? current.project : view === "chat" ? place : undefined, title: current?.title ?? question.slice(0, 60), at: Date.now(), messages: [...before, answer] }, ...all.filter((c) => c.id !== id)]);
    setChatId(id); go("chat");
    const patch = (change: (m: Message) => Partial<Message>) => setChats((all) => all.map((c) => (c.id !== id ? c : { ...c, messages: c.messages.map((m) => (m.id === answer.id ? { ...m, ...change(m) } : m)) })));
    try {
      const res = await fetch("/api/chat", {
        method: "POST", signal: controller.signal, body: JSON.stringify({ messages: history, agent_id: agent?.id, allow: again?.allow, model: model || undefined }),
        headers: { ...headers, "Content-Type": "application/json", "X-Institute-Id": String(scope.instituteId), "X-Academic-Year": String(scope.syear), ...(scope.termId ? { "X-Term-Id": String(scope.termId) } : {}) },
      });
      if (res.status === 401) return void signOut();
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => null))?.error?.message ?? (res.status === 429 ? "Too many questions at once. Wait a minute." : "The server could not answer."));
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "", finished = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (buffer + value).split("\n"); buffer = lines.pop() ?? "";
        for (const line of lines) {
          let e: any; try { e = JSON.parse(line); } catch { continue; }
          if (e.type === "step") patch((m) => ({ steps: [...(m.steps ?? []), e.label] }));
          else if (e.type === "text") patch((m) => ({ content: m.content + e.delta }));
          else if (e.type === "block") patch((m) => ({ blocks: [...(m.blocks ?? []), e.block.kind === "action" ? { ...e.block, scope } : e.block] }));
          else if (e.type === "insight") patch((m) => ({ insight: (m.insight ?? "") + e.delta }));
          else if (e.type === "suggest") patch(() => ({ suggestions: e.items }));
          else if (e.type === "context") patch(() => ({ context: { tool: e.tool, args: e.args ?? {} } }));
          else if (e.type === "error") patch(() => ({ error: e.message }));
          else if (e.type === "done") finished = true;
        }
      }
      if (!finished) throw new Error("The reply stopped before it was complete.");
    } catch (e) {
      patch(() => ({ error: controller.signal.aborted ? "Stopped." : e instanceof Error ? e.message : "Something went wrong." }));
    } finally {
      patch(() => ({ busy: false }));
      abort.current = null; setBusy(false);
    }
  };

  const allow = async (messageId: string, block: PermissionBlock, always: boolean) => {
    const chat = chats.find((c) => c.id === chatId);
    const index = chat?.messages.findIndex((m) => m.id === messageId) ?? -1;
    const question = chat?.messages.slice(0, index).reverse().find((m) => m.role === "user")?.content;
    if (!question) return;
    if (always) {
      const agent = agents.find((a) => a.id === block.agent_id);
      if (!agent) return toast("That agent no longer exists.");
      const failed = await saveAgent({ ...agent, tools: [...agent.tools, block.tool] });
      if (failed) return toast(failed);
    }
    ask(question, undefined, { messageId, allow: [block.tool] });
  };

  const patchBlock = (messageId: string, index: number, { page, ...change }: Change) =>
    setChats((all) => all.map((c) => ({ ...c, messages: c.messages.map((m) => (m.id !== messageId ? m : { ...m, blocks: m.blocks?.map((b, i) => (i === index && b.kind === "action" ? { ...b, ...change } : page && b.kind === "document" ? { ...b, html: asSaved(b.html, page) } : b)) })) })));

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const store: Store = {
    view, go, session, scope, setScope: (s) => { setScope(s); setChatId(""); }, signOut,
    chats, chat: chats.find((c) => c.id === chatId), openChat: (id) => { setChatId(id); setPlace(chats.find((c) => c.id === id)?.project); go("chat"); }, newChat: (agent, project) => { setPicked(agent && { id: agent.id, name: agent.name }); setPlace(project); setChatId(""); go("chat"); },
    modules, agents, agent: chats.find((c) => c.id === chatId)?.agent ?? (chats.some((c) => c.id === chatId) ? undefined : picked), saveAgent, deleteAgent,
    models, model, pickModel,
    ask, allow, patchBlock, pickAgent: (agent) => { setPicked(agent && { id: agent.id, name: agent.name }); if (chats.find((c) => c.id === chatId)) setChatId(""); }, stop: () => abort.current?.abort(), busy,
    saved, save: (title, message) => { setSaved((s) => [{ id: uid(), title, at: Date.now(), message }, ...s.filter((x) => x.message.id !== message.id)]); toast("Saved to My work"); },
    unsave: (id) => setSaved((s) => s.filter((x) => x.id !== id)),
    projects, project: projects.find((p) => p.id === (chats.find((c) => c.id === chatId) ?? { project: place }).project),
    saveProject: (name, id) => (projects.some((p) => p.id !== id && p.name.toLowerCase() === name.toLowerCase()) ? toast("There is already a project with this name") : setProjects((all) => (id ? all.map((p) => (p.id === id ? { ...p, name } : p)) : [{ id: uid(), name }, ...all]))),
    // what was in it stays in Activity and My work
    deleteProject: (id) => { const out = <T extends { project?: string }>(x: T) => (x.project === id ? { ...x, project: undefined } : x); setProjects((all) => all.filter((p) => p.id !== id)); setChats((all) => all.map(out)); setSaved((all) => all.map(out)); if (place === id) setPlace(undefined); },
    move: (id, project) => { const put = <T extends { id: string; project?: string }>(x: T) => (x.id === id ? { ...x, project } : x); setChats((all) => all.map(put)); setSaved((all) => all.map(put)); toast(project ? `Moved to ${projects.find((p) => p.id === project)?.name}` : "Taken out of the project"); },
    draft, setDraft: (text) => setDraftState((d) => ({ text, n: d.n + 1 })), dark, setDark, toast,
  };

  const waiting = actionsOf(chats).filter((x) => !x.block.state).length;
  const side = (rail: boolean) => {
    const hide = rail ? "hidden xl:inline" : "";
    const item = (active: boolean) => cn("group relative isolate flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors [&>svg]:transition-transform [&>svg]:duration-300 hover:[&>svg]:scale-110", rail && "justify-center xl:justify-start", active ? "font-medium text-ink" : "text-muted hover:bg-sunken/70 hover:text-ink");
    return (
      <div className="flex h-full flex-col gap-4 p-3">
        <ScopeSwitcher rail={rail} />
        <div className="space-y-1">
          <Button className={cn("w-full", rail ? "px-0 xl:justify-start xl:px-3.5" : "justify-start")} onClick={() => { store.newChat(); setDrawer(false); }} aria-label="New conversation"><Plus size={15} /><span className={hide}>New conversation</span></Button>
          <button className={item(false)} onClick={() => { setDrawer(false); setPalette(true); }} aria-label="Search"><Search size={15} /><span className={hide}>Search</span><kbd className={cn("ml-auto font-sans text-[11px] text-muted", hide)}>Ctrl K</kbd></button>
        </div>
        <nav aria-label="Main" className="space-y-0.5">
          {nav.map(([v, l, I]) => <button key={v} title={l} aria-label={l} aria-current={view === v ? "page" : undefined} onClick={() => go(v)} className={item(view === v)}>
            {/* one mark for where you are: it slides there */}
            {view === v && <motion.span layoutId={`here-${rail}`} transition={{ duration: 0.45, ease: EASE }} aria-hidden className="absolute inset-0 -z-10 rounded-lg border border-accent/20 bg-accent-soft shadow-soft" />}
            <I size={15} className={view === v ? "text-accent" : undefined} /><span className={hide}>{l}</span>{v === "tasks" && waiting > 0 && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-attention" aria-label={`${waiting} need you`} />}</button>)}
        </nav>
        <div className={cn("min-h-0 overflow-hidden", rail ? "hidden xl:block" : "")}>
          <p className="label px-2.5 pb-1">Recent</p>
          {chats.slice(0, 6).map((c) => <button key={c.id} onClick={() => store.openChat(c.id)} className="block w-full truncate rounded-md px-2.5 py-1.5 text-left text-[13px] text-muted hover:bg-sunken hover:text-ink">{c.title}</button>)}
        </div>
        <div className="mt-auto space-y-1 border-t pt-2">
          <button aria-label="Settings" onClick={() => go("settings")} className={item(view === "settings")}><Cog size={15} /><span className={hide}>Settings</span></button>
          <button aria-label={dark ? "Use light mode" : "Use dark mode"} onClick={() => setDark(!dark)} className={item(false)}>{dark ? <Sun size={15} /> : <Moon size={15} />}<span className={hide}>{dark ? "Light mode" : "Dark mode"}</span></button>
          <button aria-label="Sign out" onClick={signOut} className={item(false)}><LogOut size={15} /><span className={hide}>Sign out</span></button>
          <div className={cn("flex items-center gap-2.5 px-1.5 py-1.5", rail && "justify-center xl:justify-start")}><Monogram name={session.user.name} size={26} /><span className={cn("truncate text-[13px]", hide)}>{session.user.name}</span></div>
        </div>
      </div>
    );
  };

  const screen = view === "home" ? <Home /> : view === "chat" ? <Chat /> : view === "agents" ? <Agents /> : view === "work" ? <Work /> : view === "settings" ? <Settings /> : view === "tasks" ? <Tasks /> : view === "activity" ? <ActivityScreen /> : <Projects />;

  return (
    <MotionConfig reducedMotion="user">
      <Ctx.Provider value={store}>
        <div className="flex h-[100dvh] overflow-hidden">
          <aside className="hidden w-[60px] shrink-0 border-r bg-surface/60 md:block xl:w-[232px]">{side(true)}</aside>
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3 md:hidden">
              <Button variant="ghost" size="icon" aria-label="Open navigation" onClick={() => setDrawer(true)}><MenuIcon size={17} /></Button>
              <span className="flex-1 text-[14px] font-medium">Agent</span>
              <Button variant="ghost" size="icon" aria-label="New conversation" onClick={() => store.newChat()}><Plus size={17} /></Button>
            </header>
            <main id="main" className="min-h-0 flex-1 overflow-y-auto">
              <motion.div key={view} initial={{ opacity: 0, y: view === "chat" ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className={cn(view === "chat" && "h-full")}>{screen}</motion.div>
            </main>
          </div>
        </div>
        <Sheet_ open={drawer} onClose={() => setDrawer(false)} title="Navigation" side="left"><div className="min-h-0 flex-1">{side(false)}</div></Sheet_>
        <DG.Root open={palette} onOpenChange={setPalette}>
          <DG.Portal>
            <DG.Overlay className="fade fixed inset-0 z-50 bg-black/30" />
            <DG.Content aria-describedby={undefined} className="pop fixed left-1/2 top-[12vh] z-50 w-[min(560px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-2xl border bg-surface shadow-pop">
              <DG.Title className="sr-only">Command palette</DG.Title>
              <Command label="Command palette">
                <Command.Input placeholder="Search or jump to…" className="w-full border-b bg-transparent px-4 py-3.5 text-[15px] placeholder:text-muted" />
                <Command.List className="max-h-[52vh] overflow-y-auto p-1.5">
                  <Command.Empty className="p-6 text-center text-muted">No matches.</Command.Empty>
                  <Command.Group heading="Go to">{nav.map(([v, l, I]) => <Command.Item key={v} onSelect={() => go(v)}><I size={15} />{l}</Command.Item>)}</Command.Group>
                  <Command.Group heading="Conversations">{chats.map((c) => <Command.Item key={c.id} value={`${c.title} ${c.id}`} onSelect={() => store.openChat(c.id)}><Inbox size={15} />{c.title}</Command.Item>)}</Command.Group>
                </Command.List>
              </Command>
            </DG.Content>
          </DG.Portal>
        </DG.Root>
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-14 z-[60] flex justify-center px-4">
          <AnimatePresence>{msg && <motion.div initial={{ opacity: 0, y: -16, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.95 }} transition={{ duration: 0.35, ease: EASE }} className="rounded-full bg-ink px-4 py-2 text-[13px] text-canvas shadow-pop">{msg}</motion.div>}</AnimatePresence>
        </div>
      </Ctx.Provider>
    </MotionConfig>
  );
}

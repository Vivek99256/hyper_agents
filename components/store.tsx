"use client";
import { createContext, useContext } from "react";
import type { PermissionBlock, AgentRef, Change, UserAgent, Chat, Message, Module, Project, Saved, Scope, Session, View } from "@/lib/types";

export type Store = {
  view: View; go: (v: View) => void;
  session: Session; scope: Scope; setScope: (s: Scope) => void; signOut: () => void;
  chats: Chat[]; chat?: Chat; openChat: (id: string) => void; newChat: (agent?: AgentRef, project?: string) => void;
  /** What this login can ask about; empty until loaded. */
  modules: Module[];
  agents: UserAgent[]; agent?: AgentRef; saveAgent: (a: UserAgent) => Promise<string | null>; deleteAgent: (id: string) => Promise<void>;
  ask: (question: string, agent?: AgentRef | null) => void; pickAgent: (agent?: AgentRef) => void;
  models: string[]; model: string; pickModel: (model: string) => void;
  allow: (messageId: string, block: PermissionBlock, always: boolean) => void; patchBlock: (messageId: string, index: number, patch: Change) => void; stop: () => void; busy: boolean;
  saved: Saved[]; save: (title: string, message: Message) => void; unsave: (id: string) => void;
  /** Work grouped by what it is for. `project` is the one the open conversation, or the next one, belongs to. */
  projects: Project[]; project?: Project; saveProject: (name: string, id?: string) => void; deleteProject: (id: string) => void; move: (id: string, project?: string) => void;
  draft: { text: string; n: number }; setDraft: (text: string) => void;
  dark: boolean; setDark: (d: boolean) => void; toast: (m: string) => void;
};
export const Ctx = createContext<Store | null>(null);
export const useStore = () => useContext(Ctx)!;

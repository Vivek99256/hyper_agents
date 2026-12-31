import type { ErpKey } from "./erp";

export type View = "home" | "agents" | "chat" | "work" | "tasks" | "projects" | "activity" | "settings";
export type Option = string | { value: string; label: string };
export type Field = {
  name: string; label: string; type: "number" | "text" | "date" | "time" | "textarea" | "select" | "rows"; value: string; options?: Option[]; required?: boolean; max?: number; sum?: 1 | -1;
  /** An edit form: emptied means "remove this", so it is sent as empty. Otherwise an empty field is left out. */
  clear?: boolean;
  /** A number with decimals. */
  decimal?: boolean;
  /** Shown only while the field `on` (default payment_mode) has one of these values. */
  when?: string[]; on?: string;
  /** For "rows", one choice for each person: sent as [{ [idKey]: id, [valueKey]: choice }]. */
  rows?: { id: number; label: string; note?: string; value: string }[]; idKey?: string; valueKey?: string;
};
export type ActionBlock = {
  kind: "action"; action: string; title: string; confirm: string;
  details: [string, string][]; fields: Field[]; fixed: Record<string, unknown>;
  /** The record the change is about, for endpoints with {id}; and the name of the summed amount. */
  id?: number; total?: string;
  /** Added by the browser: the institute, year and term the form was made for, and what became of it. */
  scope?: Scope; receiptId?: number | string; state?: "sending" | "done" | "unknown" | "cancelled"; result?: string; sent?: Record<string, string>;
};
/** What became of a form. `page`: the document as the ERP saved it, shown from then on in place of the preview above the form. */
export type Change = Partial<ActionBlock> & { page?: string };
export type PermissionBlock = { kind: "permission"; tool: string; label: string; agent_id: string };
export type Block =
  | ActionBlock
  | PermissionBlock
  | { kind: "document"; title: string; html: string }
  | { kind: "stats"; items: { label: string; value: string }[] }
  | { kind: "bars"; title: string; items: { label: string; value: number; display: string }[] }
  | { kind: "table"; title: string; columns: string[]; rows: (string | number | null)[][] };
/** The lookup an answer came from. It goes back with the conversation, so that "only semester 3" can repeat it. */
export type Context = { tool: string; args: Record<string, string | number | boolean> };
export type Message = { id: string; role: "user" | "assistant"; content: string; blocks?: Block[]; steps?: string[]; context?: Context; error?: string; busy?: boolean;
  /** What the offline model makes of the records above it; '' while it is still writing. */ insight?: string;
  /** Other questions worth asking next, shown under the latest answer. */ suggestions?: { label: string; text: string }[] };
/** A part of the ERP the agent can work with, as the backend lists it for this login. */
export type Module = {
  key: string; title: string; about: string;
  /** Tool name and label: lookups, and changes that only prepare a form. */
  tools: Record<string, string>; changes: Record<string, string>;
  agents: { name: string; role: string; blurb: string; can: string[]; prompts: string[] }[];
  chips: { label: string; text: string }[];
};
export type UserAgent = { id: string; name: string; role: string; instructions: string; tools: string[]; prompts: string[] };
export type AgentRef = { id: string; name: string };
/** `project` of a conversation or a saved answer is the id of the project it was put in. */
export type Project = { id: string; name: string };
export type Chat = { id: string; title: string; at: number; messages: Message[]; agent?: AgentRef; project?: string };
export type Saved = { id: string; title: string; at: number; message: Message; project?: string };
export type Session = {
  erp: ErpKey;
  user: { name: string; profile: string };
  institutes: { id: number; name: string }[]; instituteId: number;
  years: number[]; syear: number;
  terms: { id: number; title: string; syear: number; institute_id: number }[]; termId: number | null;
};
export type Scope = { erp: ErpKey; instituteId: number; syear: number; termId: number | null };
export const yearLabel = (y: number) => `${y}-${String((y + 1) % 100).padStart(2, "0")}`;

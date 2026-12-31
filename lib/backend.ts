import { cookies } from "next/headers";
import type { ErpKey } from "./erp";

/** Server-side access to the Laravel backends. The token stays in an httpOnly cookie, never in browser code. */
export const TOKEN_COOKIE = "hyper-token";
export const ERP_COOKIE = "hyper-erp";
const origin = (address?: string) => address?.trim().replace(/\/+$/, "") ?? "";
/** Where each ERP answers. */
export const origins = (): Record<ErpKey, string> => ({ he: origin(process.env.BACKEND_URL) || "http://127.0.0.1:8010", k12: origin(process.env.K12_BACKEND_URL), g2g: origin(process.env.G2G_BACKEND_URL) });
/** The ERPs to choose from when signing in: those with an address. */
export const offered = () => (Object.entries(origins()) as [ErpKey, string][]).flatMap(([erp, url]) => (url ? [erp] : []));

export const fail = (status: number, message: string, more = {}) => Response.json({ error: { message, ...more } }, { status });

/** What the ERP said, as a sentence. Laravel also answers with a list of what is wrong for each field. */
export function said(json: any): string {
  const words = (v: unknown): string => (typeof v === "string" ? v : v && typeof v === "object" ? Object.values(v).flat().filter((x) => typeof x === "string").join(" ") : "").trim();
  const all = words(json?.errors), one = words(json?.message) || words(json?.error?.message ?? json?.error);
  return all && /^(validation|the given data|$)/i.test(one) ? all : one;
}

/** Why the ERP refused. Of a failure on its side only a message meant for people is passed on, never an error text of its code. */
export const why = (r: { status: number; json: any }, otherwise: string): string => r.json?.error?.message ?? ((r.status < 500 && said(r.json)) || otherwise);

export type SignIn = { erp: ErpKey; url: string; token: string };
/** This browser's sign-in, or the refusal to answer with. Without a request the ERP the page was opened for is not compared. */
export async function signedIn(req?: Request, note = ""): Promise<SignIn | Response> {
  const jar = await cookies();
  const token = jar.get(TOKEN_COOKIE)?.value, erp = (jar.get(ERP_COOKIE)?.value ?? "he") as ErpKey, url = origins()[erp];
  if (!token || !url) return fail(401, `Sign in required.${note}`);
  if (req && (req.headers.get("x-erp") ?? "he") !== erp) return fail(409, `This browser is signed in to another ERP now. Reload the page.${note}`);
  return { erp, url, token };
}

/** One JSON request to an ERP. */
export async function backend(address: string, init: { method?: string; token?: string; body?: unknown; headers?: Record<string, string> } = {}) {
  const res = await fetch(address, {
    method: init.method ?? "GET", cache: "no-store",
    headers: { Accept: "application/json", ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}), ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  // Laravel may print stray whitespace before the JSON body
  const text = (await res.text()).trim();
  let json: any = null; try { json = text ? JSON.parse(text) : null; } catch { /* an HTML error page */ }
  return { status: res.status, ok: res.ok, json };
}

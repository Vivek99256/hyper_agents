import { NextResponse } from "next/server";
import { backend, ERP_COOKIE, fail, offered, origins, signedIn, TOKEN_COOKIE, why, type SignIn } from "@/lib/backend";
import type { ErpKey } from "@/lib/erp";

export const dynamic = "force-dynamic";

const cookie = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" } as const;
const DAY = 86400;

function he(d: any) {
  return { user: { name: d.user.name, profile: d.user.profile }, institutes: d.institutes, instituteId: d.institute_id, years: d.years, syear: d.syear, terms: d.terms, termId: d.term_id };
}

/** Who is signed in. HE says it in its own form; K12 and G2G have an answer made for this app. */
async function session({ erp, url, token }: SignIn) {
  const r = await backend(`${url}/api/v1/${erp === "he" ? "auth/me" : "agents/bootstrap"}`, { token });
  const d = erp === "he" ? r.json?.data && he(r.json.data) : r.json;
  return r.ok && d?.user ? { ...d, erp } : fail(r.status >= 400 ? r.status : 502, why(r, "Could not load your session."));
}

export async function GET() {
  const login = await signedIn();
  if (login instanceof Response) return login;
  try {
    const s = await session(login);
    return s instanceof Response ? s : NextResponse.json(s);
  } catch {
    return fail(502, "Cannot reach the ERP server.");
  }
}

type Entry = { token: string; seconds: number; session?: object } | Response;
/** Each ERP's own sign-in, with the user name and password of that ERP. */
const SIGN_IN: Record<ErpKey, (url: string, name: string, password: string, code: string, browser: string) => Promise<Entry>> = {
  async he(url, username, password) {
    const r = await backend(`${url}/api/v1/auth/login`, { method: "POST", body: { username, password } });
    const d = r.json?.data;
    return r.ok && d?.token ? { token: d.token, seconds: (new Date(d.expires_at).getTime() - Date.now()) / 1000, session: { ...he(d), erp: "he" } } : fail(r.status >= 400 ? r.status : 502, why(r, "Sign in failed."));
  },
  async k12(url, email, password) {
    const r = await backend(`${url}/api/api-login`, { method: "POST", body: { email, password, type: "API" } });
    const token = r.json?.data?.user_token;
    if (!r.ok || !token) return fail(r.status >= 400 ? r.status : 401, r.json?.errors?.email ? "Enter the email address of your ERP account." : why(r, "Sign in failed."));
    let ends = 0; try { ends = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).exp; } catch { /* the ERP checks it itself */ }
    return { token, seconds: ends ? ends - Date.now() / 1000 : DAY };
  },
  async g2g(url, email, password, code, browser) {
    const digits = code.replace(/\s/g, "");
    const r = await backend(`${url}/login`, { method: "POST", body: { email, password, type: "API", ...(digits && (/^\d{6}$/.test(digits) ? { two_factor_code: digits } : { recovery_code: code.trim() })) }, headers: { "User-Agent": browser } });
    if (r.json?.two_factor_required) return fail(r.status, why(r, "Enter the code from your authenticator app."), { code: true });
    const token = r.json?.sessionData?.token;
    // the ERP ends a sign-in after thirty days without use
    return r.ok && token ? { token, seconds: 30 * DAY } : fail(r.status >= 400 ? r.status : 401, why(r, "Sign in failed."));
  },
};
const signOut = ({ erp, url, token }: SignIn) => (erp === "k12" ? null : backend(`${url}/api/${erp === "he" ? "v1/auth" : "account"}/logout`, { method: "POST", token }).catch(() => null));

/** Sign in with the ERP user name and password. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const erp = (body?.erp ?? "he") as ErpKey;
  if (!offered().includes(erp)) return fail(422, "Choose an ERP.");
  const url = origins()[erp];
  try {
    const entry = await SIGN_IN[erp](url, String(body?.username ?? ""), String(body?.password ?? ""), String(body?.code ?? ""), req.headers.get("user-agent") ?? "");
    if (entry instanceof Response) return entry;
    const login = { erp, url, token: entry.token };
    const s = entry.session ?? (await session(login));
    if (s instanceof Response) { await signOut(login); return s; }
    const res = NextResponse.json(s);
    const age = { ...cookie, maxAge: Math.max(60, Math.floor(entry.seconds)) };
    res.cookies.set(TOKEN_COOKIE, entry.token, age);
    res.cookies.set(ERP_COOKIE, erp, age);
    return res;
  } catch {
    return fail(502, "Cannot reach the ERP server.");
  }
}

export async function DELETE(req: Request) {
  const login = await signedIn(req);
  const res = NextResponse.json({ ok: true });
  // a page of another ERP signs nobody out of this one
  if (login instanceof Response && login.status === 409) return res;
  if (!(login instanceof Response)) await signOut(login);
  for (const name of [TOKEN_COOKIE, ERP_COOKIE]) res.cookies.set(name, "", { ...cookie, maxAge: 0 });
  return res;
}

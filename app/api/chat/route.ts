import { fail, signedIn, why } from "@/lib/backend";

export const dynamic = "force-dynamic";

/** Passes the agent's reply on line by line as it is written. */
export async function POST(req: Request) {
  const login = await signedIn(req);
  if (login instanceof Response) return login;
  const scope = ["x-institute-id", "x-academic-year", "x-term-id"].flatMap((h) => (req.headers.get(h) ? [[h, req.headers.get(h)!]] : []));
  try {
    const res = await fetch(`${login.url}/api/v1/agents/chat`, {
      method: "POST", body: await req.text(), cache: "no-store", signal: req.signal,
      headers: { ...Object.fromEntries(scope), Authorization: `Bearer ${login.token}`, "Content-Type": "application/json", Accept: "application/json" },
    });
    if (!res.ok) {
      const json = await res.json().catch(() => null);
      return fail(res.status, res.status === 429 && !json?.error ? "Too many questions at once. Wait a minute." : why({ status: res.status, json }, "The server could not answer."));
    }
    return new Response(res.body, { headers: { "Content-Type": res.headers.get("content-type") ?? "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache, no-transform" } });
  } catch {
    return fail(502, "Cannot reach the ERP server.");
  }
}

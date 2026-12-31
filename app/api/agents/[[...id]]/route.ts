import { NextResponse } from "next/server";
import { backend, fail, signedIn, why } from "@/lib/backend";

export const dynamic = "force-dynamic";

/** The user's own agents: list and create at /api/agents, the models at /api/agents/models, change and delete at /api/agents/{id}. */
async function forward(req: Request, { params }: { params: Promise<{ id?: string[] }> }) {
  const login = await signedIn(req);
  if (login instanceof Response) return login;
  const { id = [] } = await params;
  if (id.length > 1 || (id[0] && !/^[a-f0-9]{8}$/.test(id[0]) && !(req.method === "GET" && id[0] === "models"))) return fail(404, "Not found.");
  const body = req.method === "POST" || req.method === "PUT" ? await req.json().catch(() => null) : undefined;
  try {
    const r = await backend(`${login.url}/api/v1/${["agents", ...id].join("/")}`, { method: req.method, token: login.token, body });
    return r.ok && r.json ? NextResponse.json(r.json, { status: r.status }) : fail(r.ok ? 502 : r.status, why(r, "The server could not answer."));
  } catch {
    return fail(502, "Cannot reach the ERP server.");
  }
}
export { forward as GET, forward as POST, forward as PUT, forward as DELETE };

import { NextResponse } from "next/server";
import { backend, fail, signedIn, why } from "@/lib/backend";

export const dynamic = "force-dynamic";

/** The receipt as the ERP stored it, for one institute and year. K12 also keeps receipts of refunds. */
export async function GET(req: Request) {
  const login = await signedIn(req);
  if (login instanceof Response) return login;
  const q = new URL(req.url).searchParams, id = q.get("id") ?? "", k12 = login.erp === "k12";
  const [institute, year] = ["institute", "year"].map((k) => Number(q.get(k)));
  if (login.erp === "g2g" || !(k12 ? /^(refund-)?[1-9]\d*$/ : /^[1-9]\d*$/).test(id) || ![institute, year].every((n) => Number.isInteger(n) && n > 0)) return fail(422, "Which receipt?");
  const r = await backend(`${login.url}/api/v1/${k12 ? "agents" : "fees"}/receipt/${id}`, { token: login.token, headers: { "X-Institute-Id": String(institute), "X-Academic-Year": String(year) } }).catch(() => null);
  if (!r) return fail(502, "Cannot reach the ERP server.");
  if (!r.ok || !r.json?.data) return fail(r.ok ? 502 : r.status, why(r, "The receipt could not be read."));
  // the pictures of a K12 receipt are at the address the ERP itself names
  return NextResponse.json({ data: { base: login.url, ...(k12 ? r.json.data : { ...r.json.data, base: login.url }) } });
}

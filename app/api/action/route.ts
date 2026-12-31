import { NextResponse } from "next/server";
import { ENDPOINTS } from "@/lib/actions";
import { fail, said, signedIn } from "@/lib/backend";

export const dynamic = "force-dynamic";

/** In a punch "@date" and "@time" stand for the moment of Confirm, by this server's clock and not by that of the person's computer. */
function stamped(payload: Record<string, unknown>) {
  const [date, time] = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }).split(" ");
  return Object.fromEntries(Object.entries(payload).map(([k, v]) => [k, v === "@date" ? date : v === "@time" ? time : v]));
}

/** Passes a confirmed form on to the ERP's own endpoint, which checks rights and figures itself. Only the changes listed in lib/actions can be made. */
export async function POST(req: Request) {
  const login = await signedIn(req, " Nothing was saved.");
  if (login instanceof Response) return login;
  const { erp, url, token } = login;
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail(415, "Not accepted.");
  const body = await req.json().catch(() => null);
  const endpoint = Object.hasOwn(ENDPOINTS[erp], body?.action) ? ENDPOINTS[erp][body.action] : undefined;
  const { instituteId, syear, termId } = body?.scope ?? {};
  if (!endpoint || !body?.payload || !instituteId || !syear) return fail(422, "This form is not complete. Nothing was saved.");
  if (endpoint.path.includes("{id}") && !(Number.isInteger(body.id) && body.id > 0)) return fail(422, "This form does not say which record it is about. Nothing was saved.");
  // G2G's endpoints have no version in their address
  const address = `${url}/api/${erp === "g2g" ? "" : "v1/"}${endpoint.path.replace("{id}", String(body.id))}`;
  const payload = erp === "g2g" && body.action.startsWith("punch_") ? stamped(body.payload) : body.payload;
  try {
    const res = await fetch(address, {
      method: endpoint.method, cache: "no-store", body: JSON.stringify(payload),
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json", "X-Institute-Id": String(instituteId), "X-Academic-Year": String(syear), ...(termId ? { "X-Term-Id": String(termId) } : {}) },
    });
    const text = (await res.text()).trim();
    let json: any = null; try { json = JSON.parse(text); } catch { /* an HTML error page */ }
    // a page instead of an answer says nothing about what became of the change
    if (res.ok && !json && erp !== "he") return fail(502, "The ERP did not say whether this was saved.");
    const message = (res.status < 500 && said(json)) || (res.ok ? "Saved." : "The ERP did not accept this.");
    // some saves answer 200 and only list what they left out ("0 allocated, 1 skipped"): with nothing saved that is a refusal, and the reasons say why
    const { saved, updated, skipped } = json?.data ?? {};
    const reasons = Array.isArray(skipped) ? skipped.map((s: any) => s?.reason).filter(Boolean).join(" ") : "";
    if (res.ok && (saved ?? updated) === 0 && reasons) return fail(409, reasons);
    // and G2G says some refusals with 200 and a status of 0
    if (res.ok && erp === "g2g" && [json?.status, json?.success].some((s) => s === 0 || s === false)) return fail(409, message);
    const receipt = erp === "k12" ? json?.data?.receipt : body.action === "collect" ? Number(json?.data?.id) : undefined;
    // a certificate gets its number when it is saved, which need not be the one of the preview
    const issued = res.ok && body.action === "issue_certificate" ? json?.data?.[0] : undefined;
    const outcome = issued?.certificate_no ? `${message}. Its number is ${issued.certificate_no}.` : reasons ? `${message} ${reasons}` : message;
    return NextResponse.json({ message: outcome, receiptId: (res.ok && receipt) || undefined, page: issued?.html || undefined }, { status: res.status });
  } catch {
    return fail(502, "Cannot reach the ERP server.");
  }
}

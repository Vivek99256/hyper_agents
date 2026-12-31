"use client";
import * as DG from "@radix-ui/react-dialog";
import { Printer, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { erpHeader } from "@/lib/erp";
import type { Scope } from "@/lib/types";
import { Button } from "./ui";

/*
 * The receipt of the ERP frontend (features/finance/shared/receipt-modal.tsx): the same stored HTML and CSS, the same
 * cleaning, the same plain layout when nothing is stored, and the same A5 landscape print page. Keep the two alike.
 * K12 prints its stored receipt on whatever paper the printer has, so for K12 no page size is set.
 */
function safeHtml(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,iframe,object,embed,form,input,button,link,meta,base,svg,math").forEach((n) => n.remove());
  doc.body.querySelectorAll("*").forEach((el) => Array.from(el.attributes).forEach((a) => {
    const value = a.value.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
    if (a.name.startsWith("on") || /^(javascript|vbscript|data:text)/.test(value)) el.removeAttribute(a.name);
  }));
  return doc.body.innerHTML;
}

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (v: unknown) => Number(v ?? 0).toLocaleString();

function plain(r: any) {
  const date = r.receiptdate ? String(r.receiptdate).split("-").reverse().join("-") : "-";
  const row = (label: string, value: string, style = "") => `<tr style="${style}"><td style="padding:6px 12px">${label}</td><td style="padding:6px 12px;text-align:right">${value}</td></tr>`;
  return `<div style="border:2px solid #c5cbd9;border-radius:8px;padding:20px;font-size:13px">
<div style="text-align:center;border-bottom:3px double #e2e8f0;padding-bottom:12px">
${[r.header?.line_1, r.header?.line_2, r.header?.line_3, r.header?.line_4].filter(Boolean).map((l, i) => `<p style="${i ? "font-size:12px" : "font-size:16px;font-weight:700;text-transform:uppercase"}">${esc(l)}</p>`).join("")}
<p style="display:inline-block;margin-top:8px;border:1px solid #e2e8f0;padding:2px 16px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em">Fee Receipt</p></div>
<div style="display:grid;grid-template-columns:1fr 1fr;row-gap:6px;margin-top:12px;font-size:12px">
<div>Edu Year : <strong>${esc(r.edu_year)}</strong></div><div style="text-align:right">Receipt No. : <strong>${esc(r.receipt_no)}</strong></div>
<div>Std/Div. : <strong>${esc(r.standard_name || "-")}${r.division_name ? ` / ${esc(r.division_name)}` : ""}</strong></div><div style="text-align:right">Date : <strong>${esc(date)}</strong></div>
<div>Name : <strong>${esc(r.student_name)}</strong></div><div style="text-align:right">Enrolment No. : <strong>${esc(r.enrollment_no || "-")}</strong></div></div>
<table border="1" style="width:100%;margin-top:12px;font-size:12px"><thead><tr><th style="padding:6px 12px;text-align:left">Fee Description</th><th style="padding:6px 12px;text-align:right;width:144px">Received (Rs.)</th></tr></thead><tbody>
${row("Tuition Fees", num(r.amount))}${r.fine > 0 ? row("Fine / Late Fee", num(r.fine)) : ""}${r.discount > 0 ? row("Discount", `-${num(r.discount)}`) : ""}${row("Total", `₹${num(r.net_total)}`, "font-weight:700;text-align:right")}</tbody></table>
<div style="margin-top:12px;font-size:12px"><p><strong>In Words : </strong>${esc(r.in_words)}</p>
<p><strong>Payment By : </strong><u>${esc(r.payment_mode)}</u>${r.bank_name ? ` ${esc(String(r.bank_name).toUpperCase())}` : ""}${r.cheque_no ? ` - ${esc(r.cheque_no)}` : ""}</p>
${r.remarks ? `<p><strong>Remarks : </strong>${esc(r.remarks)}</p>` : ""}</div>
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:24px;border-top:1px solid #e2e8f0;padding-top:12px;font-size:11px"><strong>THIS IS COMPUTER GENERATED RECEIPT.</strong><span style="border-top:1px solid #64748b;padding:4px 16px 0">Signature</span></div></div>`;
}

/** What the ERP page around the receipt does to it on screen (its CSS reset and font). Print does not use this. */
const SCREEN = `@font-face{font-family:Inter;src:url(__FONT__) format("woff2");font-weight:100 900}
*,::before,::after{box-sizing:border-box;border:0 solid #e5e7eb}
body,h1,h2,h3,h4,h5,h6,p,figure,hr{margin:0}
body{background:#fff;color:#0f172a;font-family:Inter,system-ui,sans-serif;line-height:1.5;padding:8px}
h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}
table{border-collapse:collapse;border-color:inherit;text-indent:0}
b,strong{font-weight:bolder}
img{display:block;max-width:100%;height:auto;vertical-align:middle}
table[border="1"] th,table[border="1"] td{border:1px solid #e2e8f0}`;

export function Receipt({ id, scope, open, onClose }: { id: number | string; scope: Scope; open: boolean; onClose: () => void }) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [height, setHeight] = useState(420);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (!open || data) return;
    setError("");
    fetch(`/api/receipt?id=${id}&institute=${scope.instituteId}&year=${scope.syear}`, { headers: erpHeader(scope.erp ?? "he") })
      .then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error?.message); setData(j.data); })
      .catch((e) => setError(e.message || "The receipt could not be read."));
  }, [open, data, id, scope]);

  const body = data ? (data.receipt_html ? safeHtml(data.receipt_html) : plain(data)) : "";
  // no script can run in either frame: the sandbox does not allow it
  const view = data && `<!doctype html><meta charset="utf-8"><base href="${esc(data.base)}/"><style>${SCREEN.replace("__FONT__", `${location.origin}/receipt-inter.woff2`)}${data.receipt_html ? data.receipt_css ?? "" : ""}</style><body>${body}</body>`;

  const name = data?.receipt_no ? `Fee Receipt #${data.receipt_no}` : "Fee Receipt";
  const print = () => {
    const f = document.createElement("iframe");
    f.setAttribute("sandbox", "allow-same-origin allow-modals");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    f.onload = () => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => f.remove(), 1000); };
    f.srcdoc = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <base href="${esc(data.base)}/" />
  <title>${esc(name)}</title>
  <style>
    ${scope.erp === "k12" ? "" : "@page { size: A5 landscape; margin: 8mm; }"}
    body { margin: 0; padding: 0; background: #fff; font-family: Arial, Helvetica, sans-serif; }
    ${data.receipt_css ?? ""}
  </style>
</head>
<body>${body}</body>
</html>`;
    document.body.appendChild(f);
  };

  return (
    <DG.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DG.Portal>
        <DG.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <DG.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[calc(100vw-24px)] max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-[20px] border bg-surface shadow-pop">
          <div className="flex items-center justify-between gap-4 border-b px-6 py-4">
            <DG.Title className="text-[20px] font-semibold">{name}</DG.Title>
            <DG.Close asChild><Button variant="ghost" size="icon" aria-label="Close"><X size={16} /></Button></DG.Close>
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {error && <p role="alert" className="text-danger">{error}</p>}
            {!data && !error && <div className="skeleton h-64 w-full" aria-label="Loading receipt" />}
            {view && <iframe ref={frame} title="Fee receipt" sandbox="allow-same-origin" srcDoc={view} style={{ height }} className="block w-full bg-white"
              onLoad={() => setHeight(frame.current?.contentDocument?.documentElement.scrollHeight ?? 420)} />}
            <div className="flex justify-end gap-2">
              <Button onClick={onClose}>Close</Button>
              {view && <Button variant="primary" onClick={print}><Printer size={14} />Print Receipt</Button>}
            </div>
          </div>
        </DG.Content>
      </DG.Portal>
    </DG.Root>
  );
}

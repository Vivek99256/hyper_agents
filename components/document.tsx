"use client";
import { Code, Download, Printer } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "./ui";

/**
 * The page the ERP saved, in the frame of its preview and with the pictures of it: both come from the same template, but the
 * saved one only links to its pictures and a page here loads nothing.
 */
export function asSaved(preview: string, saved: string) {
  const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
  const page = parse(preview), fresh = parse(saved), pictures = [...page.images].map((i) => i.getAttribute("src") ?? "");
  [...fresh.images].forEach((img, i) => (pictures[i] ? img.setAttribute("src", pictures[i]) : img.removeAttribute("src")));
  // a style at its start is put into the head by the parser
  (page.querySelector(".cert-page") ?? page.body).innerHTML = fresh.head.innerHTML + fresh.body.innerHTML;
  return `<!doctype html>${page.documentElement.outerHTML}`;
}

/** A page the agent made: shown, printed or downloaded. Its frame runs no script and loads nothing from outside. */
export function DocumentCard({ title, html }: { title: string; html: string }) {
  const [code, setCode] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const page = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">${html}`;
  // a page that was cut off part-way shows as a blank sheet: say so instead of leaving it to be guessed
  const unfinished = /<(!doctype|html|style)/i.test(html) && !/<\/(body|html)>/i.test(html);
  const download = () => {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${title}.html`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <figure className="card overflow-hidden">
      <figcaption className="flex items-center gap-1 border-b py-1.5 pl-4 pr-2">
        <span className="label min-w-0 flex-1 truncate">{title}</span>
        <Button variant="ghost" size="sm" aria-pressed={code} onClick={() => setCode(!code)}><Code size={14} />{code ? "Preview" : "Code"}</Button>
        <Button variant="ghost" size="sm" onClick={download}><Download size={14} />HTML</Button>
        <Button variant="ghost" size="sm" disabled={code} onClick={() => { frame.current?.contentWindow?.focus(); frame.current?.contentWindow?.print(); }}><Printer size={14} />Print</Button>
      </figcaption>
      {unfinished && <p role="alert" className="border-b px-4 py-2 text-[13px] text-attention">This page was not finished, so the preview may be blank. Ask for it again, or ask for a simpler one.</p>}
      {code
        ? <pre className="max-h-[min(70vh,720px)] min-h-[420px] overflow-auto p-4 text-[12px] leading-5"><code>{html}</code></pre>
        : <iframe ref={frame} title={title} sandbox="allow-same-origin allow-modals" srcDoc={page} className="block h-[min(70vh,720px)] min-h-[420px] w-full bg-white" />}
    </figure>
  );
}

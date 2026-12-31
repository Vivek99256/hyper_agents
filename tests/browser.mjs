// node tests/browser.mjs [folder for screenshots] [folder with samples]
// The app in a real browser against a made-up ERP: nothing here can reach the live one. It builds a copy of the app in
// .check, so a running `npm run dev` is not disturbed, and stops only what it started. Samples are answers of the ERP's
// own checks with everything personal masked (AGENT_SAMPLES, see README): each different kind of answer is shown once.
import { execSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const shots = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "agent-ui-shots"));
const copy = path.join(root, ".check"); // inside the project, so it finds node_modules
const from = path.resolve(process.env.APP_FROM ?? root); // or a snapshot, while somebody else is changing the app
const [ERP, APP, CDP] = [8099, 3101, 9333];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let passed = 0, failed = 0;
const check = (what, ok, note = "") => { ok ? passed++ : failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${what}${ok || !note ? "" : `  (${note})`}`); };

// ---- the samples: one of each kind of answer
const folder = process.argv[3], read = (file) => JSON.parse(fs.readFileSync(path.join(folder, file), "utf8"));
const kinds = new Set();
const samples = !folder ? [] : fs.readdirSync(folder).filter((f) => /-\d+-\d+\.json$/.test(f)).sort().map((f) => ({ name: f.replace(/-\d+(-\d+)\.json$/, "$1"), ...read(f) })).filter((s) => {
  const kind = s.name.replace(/-\d+$/, "") + JSON.stringify(s.events.filter((e) => e.block).map(({ block: b }) => [b.kind, b.columns ?? b.fields?.map((x) => x.name) ?? b.items?.length]));
  return !kinds.has(kind) && kinds.add(kind);
});

// ---- the made-up ERP
const session = { user: { name: "Test User", profile: "Admin" }, institutes: [{ id: 10, name: "Test College" }], institute_id: 10, years: [2026, 2025], syear: 2026, terms: [{ id: 1, title: "Odd Sem", syear: 2026, institute_id: 10 }], term_id: 1, token: "fake", expires_at: new Date(Date.now() + 3.6e6).toISOString() };
let modules = [
  { key: "fees", title: "Fees", about: "Billed, collected and pending fees.", tools: { fee_summary: "Fee totals", fee_defaulters: "Students with pending fees" }, changes: { collect_fee: "Collect a fee" }, agents: [{ name: "Fee Assistant", role: "Finance office", blurb: "Ask anything about fees.", can: ["Billed and collected"], prompts: ["How much fee is outstanding?"] }], chips: [{ label: "Outstanding fees", text: "How much fee is outstanding?" }, { label: "બાકી ફી", text: "કેટલી ફી બાકી છે?" }] },
  { key: "attendance", title: "Attendance", about: "Attendance of a class or a student.", tools: { class_attendance: "Attendance of a class" }, changes: { mark_attendance: "Mark attendance" }, agents: [{ name: "Attendance Desk", role: "Class work", blurb: "Marks and reads attendance.", can: ["One class"], prompts: ["Attendance of semester 1 A"] }], chips: [{ label: "Attendance", text: "Attendance of semester 1 A" }] },
  { key: "general", title: "General", about: "How to do a task.", tools: { erp_help: "How to do a task in the ERP" }, changes: {}, agents: [], chips: [] },
];
const field = (name, label, type, value, more = {}) => ({ name, label, type, value, ...more });
const forms = {
  collect: { kind: "action", action: "collect", title: "Collect fee", confirm: "Collect fee", details: [["Student", "Sample Student"], ["Enrolment", "E2"]], fixed: { student_id: 2, months: ["62026"] }, fields: [field("fees_data.tution_fee", "Tuition (due ₹6,000)", "number", "6000", { sum: 1 }), field("discount", "Discount", "number", "0", { sum: -1 }), field("payment_mode", "Payment mode", "select", "Cash", { options: ["Cash", "Cheque"] }), field("receiptdate", "Receipt date", "date", "2026-12-30", { required: true }), field("cheque_no", "Cheque number", "text", "", { when: ["Cheque"] })] },
  // every other kind of field at once; its action is not in the allow-list, so the app itself must refuse it
  kinds: { kind: "action", action: "not_allowed", title: "Mark attendance", confirm: "Save", total: "Total", details: [["Class", "SEM 1 A"]], fixed: { date: "2026-12-30" }, id: 7, fields: [field("reason", "Reason", "textarea", ""), field("kind", "Kind", "select", "", { options: [{ value: "3", label: "Lecture" }, { value: "4", label: "Lab" }], required: true }), field("time", "Time", "time", "10:30"), field("batch", "Batch", "text", "", { when: ["4"], on: "kind" }),
    field("marks", "Students", "rows", "", { required: true, idKey: "student_id", valueKey: "code", options: [{ value: "P", label: "Present" }, { value: "A", label: "Absent" }], rows: [{ id: 1, label: "Student One", note: "121", value: "A" }, { id: 2, label: "Student Two", note: "122", value: "" }, { id: 3, label: "Student Three", note: "123", value: "" }] })] },
  // two that are in the allow-list: a list of people, and an edit form in which a value is removed
  attendance: { kind: "action", action: "mark_attendance", title: "Attendance of a lecture", confirm: "Save attendance", details: [["Lecture", "L1-L2 - Data Structure (Lab)"]], fixed: { standard_id: 4, division_id: 1, date: "2026-12-30", attendance_type: "Regular", subject_id: "12", period_id: "7###8", batch_id: 3 }, fields: [
    field("marks", "Students", "rows", "", { required: true, idKey: "student_id", valueKey: "code", options: [{ value: "P", label: "Present" }, { value: "A", label: "Absent" }], rows: [{ id: 11, label: "Student Four", note: "124 · Roll 1", value: "" }, { id: 12, label: "Student Five", note: "125 · Roll 2", value: "" }] })] },
  student: { kind: "action", action: "edit_student", title: "Change student details", confirm: "Save changes", details: [["Student", "Student Six"]], fixed: { standard_id: 4, division_id: 1, gender: "M" }, id: 7, fields: [
    field("first_name", "First name", "text", "Six", { required: true, max: 50 }), field("mobile", "Mobile", "text", "9999999998", { required: true, max: 20 }), field("email", "Email", "text", "old@example.com", { clear: true }), field("city", "City", "text", "", { clear: true }), field("address", "Address", "textarea", "1 Road", { clear: true })] },
};
// the ERP answers this one with success although it saved nothing
forms.room = { kind: "action", action: "allot_room", title: "Allot a hostel room", confirm: "Allot room", details: [["Student", "Student Seven"], ["Room", "101"], ["Bed", "2"]], fixed: { profile_id: 5, rows: [{ user_id: 9, hostel_id: 1, room_id: 2, bed_no: "2" }] }, fields: [] };
// the lines of a list are fields of their own, beside what is fixed in the same line
forms.requisition = { kind: "action", action: "add_requisition", title: "Add a requisition", confirm: "Add requisition", details: [["A4 paper", "40 in stock"], ["Stapler", "3 in stock"]], fixed: { items: [{ item_id: 4 }, { item_id: 9 }] }, fields: [field("items.0.item_qty", "Quantity: A4 paper", "number", "5", { required: true }), field("items.1.item_qty", "Quantity: Stapler", "number", "1", { required: true }), field("remarks", "Remarks", "textarea", "")] };
// a certificate: somebody else has given one since the preview, so the ERP saves it under the next number
const pixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const certificate = (no, logo) => `<style>.no{font-weight:bold}</style><p class="no">Certificate No. ${no}</p><img alt="Logo" src="${logo}"><p>This is to certify that Student Eight studies here.</p>`;
forms.certificate = [{ kind: "document", title: "Bonafide", html: `<!doctype html><html><head><style>.cert-page{padding:12px}</style></head><body><div class="cert-page">${certificate(747, pixel)}</div></body></html>` },
  { kind: "action", action: "issue_certificate", title: "Issue a certificate", confirm: "Issue certificate", details: [["Student", "Student Eight"], ["Certificate", "Bonafide"]], fixed: { template_id: 3, student_ids: [8] }, fields: [] }];
// K12 and G2G: a fee and a punch, and a leave that G2G refuses with "200, status 0"
const other = {
  k12: { user: { name: "Test Clerk", profile: "Fees Clerk" }, institutes: [{ id: 47, name: "Test School" }], instituteId: 47, years: [2026], syear: 2026, terms: [{ id: 3, title: "Term 1", syear: 2026, institute_id: 47 }], termId: 3 },
  g2g: { user: { name: "Test Employee", profile: "Employee" }, institutes: [{ id: 7, name: "Test Organisation" }], instituteId: 7, years: [2025], syear: 2025, terms: [], termId: null },
};
forms.punch = { kind: "action", action: "punch_in", title: "Punch in", confirm: "Punch in", details: [["Employee", "Test Employee"]], fixed: { punchin_date: "@date", punchin_time: "@time" }, fields: [field("work_mode", "Working from", "select", "office", { options: [{ value: "office", label: "Office" }, { value: "home", label: "Home" }], required: true })] };
forms.leave = { kind: "action", action: "apply_leave", title: "Leave application", confirm: "Send application", details: [["Employee", "Test Employee"]], fixed: { user_id: 5 }, fields: [field("from_date", "From", "date", "2027-01-20", { required: true })] };
const got = { chats: [], writes: [], agents: [] };
let mine = [];
const erp = http.createServer((q, r) => {
  let body = ""; q.on("data", (c) => (body += c)); q.on("end", () => {
    const json = (data, status = 200) => { r.writeHead(status, { "Content-Type": "application/json" }); r.end(JSON.stringify(data)); };
    if (q.url.endsWith("/agents/chat")) {
      const req = JSON.parse(body), asked = req.messages.at(-1).content;
      r.writeHead(200, { "Content-Type": "application/x-ndjson" });
      const send = (...events) => events.forEach((e) => r.write(JSON.stringify(e) + "\n"));
      const sample = samples[asked.match(/^sample (\d+):/)?.[1]];
      if (sample) { send(...sample.events.filter((e) => e.type !== "done"), { type: "done" }); return r.end(); }
      got.chats.push(req);
      send({ type: "step", label: "Reading your question" });
      return setTimeout(() => {
        if (asked.includes("break")) return r.destroy();
        if (asked.includes("collect")) send({ type: "text", delta: "₹6,000 is due." }, { type: "block", block: forms.collect });
        else if (asked.includes("lecture")) send({ type: "text", delta: "Choose present or absent." }, { type: "block", block: forms.attendance });
        else if (asked.includes("change")) send({ type: "text", delta: "Check the form." }, { type: "block", block: forms.student });
        else if (asked.includes("bonafide")) send({ type: "text", delta: "Check the certificate." }, ...forms.certificate.map((block) => ({ type: "block", block })));
        else if (asked.includes("requisition")) send({ type: "text", delta: "Check the items." }, { type: "block", block: forms.requisition });
        else if (asked.includes("allot")) send({ type: "text", delta: "Check the room." }, { type: "block", block: forms.room });
        else if (asked.includes("punch")) send({ type: "text", delta: "Press Confirm to punch in." }, { type: "block", block: forms.punch });
        else if (asked.includes("leave")) send({ type: "text", delta: "Check the dates." }, { type: "block", block: forms.leave });
        else if (asked.includes("mark")) send({ type: "text", delta: "Check the list." }, { type: "block", block: forms.kinds });
        else if (req.agent_id && !(req.allow ?? []).length) send({ type: "text", delta: "My Desk needs your permission." }, { type: "block", block: { kind: "permission", tool: "fee_summary", label: "Fee totals", agent_id: req.agent_id } });
        else send({ type: "text", delta: `**Fees**\n\n₹1,000 is outstanding.` }, { type: "block", block: { kind: "stats", items: [{ label: "Billed", value: "₹5,000" }, { label: "Outstanding", value: "₹1,000" }] } }, { type: "block", block: { kind: "bars", title: "By semester", items: [{ label: "SEM 1", value: 3, display: "3" }, { label: "SEM 3", value: 1, display: "1" }] } },
          { type: "block", block: { kind: "table", title: "Pending", columns: ["Enrolment", "Student", "Semester", "Division", "Mobile", "Balance"], rows: Array.from({ length: 14 }, (_, i) => [`E${i}`, `Student ${i}`, "COMPUTER SEM - 1", "A", "9999999999", "₹1,000"]) } }, { type: "context", tool: "fee_defaulters", args: { semester: 1 } });
        send({ type: "done" }); r.end();
      }, 700);
    }
    if (q.url === "/api/api-login") return JSON.parse(body).password === "test" ? json({ status: 1, data: { user_token: `x.${Buffer.from('{"exp":4102444800}').toString("base64url")}.k12` } }) : json({ status: 0, message: "Invalid User Id And Password" }, 401);
    if (q.url === "/login") return JSON.parse(body).two_factor_code === "123456" ? json({ status: 1, sessionData: { token: "g2g" } }) : json({ status: 0, two_factor_required: true, message: "Enter the code from your authenticator app." }, 401);
    if (q.url.endsWith("/agents/bootstrap")) return json(q.headers.authorization.endsWith("g2g") ? other.g2g : other.k12);
    if (q.url.endsWith("/agents/receipt/5")) return json({ data: { receipt_html: '<table border="1"><tr><td>Receipt No. : 5</td></tr></table>', receipt_css: "td{padding:4px}", base: "http://127.0.0.1" } });
    if (q.url.endsWith("/agents/models")) return json({ data: ["model-a", "model-b"] });
    if (q.url.includes("/agents") && !q.url.includes("/agents/actions/")) {
      if (q.method === "POST") { mine = [{ ...JSON.parse(body), id: "abcd1234" }]; got.agents.push(JSON.parse(body)); return json({ data: mine[0] }, 201); }
      return json({ data: mine, modules });
    }
    if (q.method !== "GET" && !q.url.includes("/auth/")) { got.writes.push({ method: q.method, url: q.url, scope: [q.headers["x-institute-id"], q.headers["x-academic-year"], q.headers["x-term-id"]], body: JSON.parse(body || "{}") });
      if (q.url.includes("/agents/actions/")) return json({ message: "Receipt 5 is saved.", data: { receipt: "5" } });
      if (q.url.endsWith("/certificates/issue")) return json({ message: "Certificate issued", data: [{ id: 1, student_id: 8, certificate_no: "748", html: certificate(748, "http://127.0.0.1:9/storage/fees/logo.png") }] });
      if (q.url.endsWith("/leave/requests")) return json({ status: 0, message: "You already have leave on that day." });
      return json(q.url.endsWith("/hostel/allocation") ? { message: "0 allocated, 1 skipped.", data: { saved: 0, skipped: [{ id: 9, name: "Student Seven", reason: "Bed 2 in room 101 is already taken." }] } } : { message: "Saved." }); }
    json({ data: session });
  });
}).listen(ERP, "127.0.0.1");

// ---- a copy of the app
fs.mkdirSync(shots, { recursive: true });
fs.mkdirSync(copy, { recursive: true });
for (const name of ["app", "components", "lib", "public", "package.json", "postcss.config.js", "tailwind.config.ts", "tsconfig.json", "next-env.d.ts"]) {
  fs.rmSync(path.join(copy, name), { recursive: true, force: true });
  if (fs.existsSync(path.join(from, name))) fs.cpSync(path.join(from, name), path.join(copy, name), { recursive: true });
}
// types are checked on their own (npx tsc --noEmit)
fs.writeFileSync(path.join(copy, "next.config.mjs"), "export default { devIndicators: false, eslint: { ignoreDuringBuilds: true }, typescript: { ignoreBuildErrors: true } };\n");
const env = { ...process.env, BACKEND_URL: `http://127.0.0.1:${ERP}`, K12_BACKEND_URL: "", G2G_BACKEND_URL: "", NEXT_TELEMETRY_DISABLED: "1" };
const next = path.join(root, "node_modules/next/dist/bin/next");
const started = [], begun = Date.now();
const took = (what) => console.log(`      ${what}: ${Math.round((Date.now() - begun) / 1000)} s`);
const stop = () => { for (const p of started) try { process.platform === "win32" ? execSync(`taskkill /pid ${p.pid} /T /F`, { stdio: "ignore" }) : p.kill(); } catch { /* already gone */ } erp.close(); };
try {
  // an unchanged app is not built again
  const sources = ["app", "components", "lib"].flatMap((d) => fs.readdirSync(path.join(from, d), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name))).sort();
  const print = createHash("sha1").update(sources.map((f) => f + fs.readFileSync(f)).join()).digest("hex"), stamp = path.join(copy, ".next/built");
  if (!fs.existsSync(stamp) || fs.readFileSync(stamp, "utf8") !== print) execSync(`"${process.execPath}" "${next}" build`, { cwd: copy, env, stdio: ["ignore", "ignore", "inherit"] });
  fs.writeFileSync(stamp, print);
  started.push(spawn(process.execPath, [next, "start", "-p", String(APP), "-H", "127.0.0.1"], { cwd: copy, env, stdio: "ignore" }));
  // the same build once more, with an address for each ERP
  started.push(spawn(process.execPath, [next, "start", "-p", String(APP + 1), "-H", "127.0.0.1"], { cwd: copy, env: { ...env, K12_BACKEND_URL: env.BACKEND_URL, G2G_BACKEND_URL: env.BACKEND_URL }, stdio: "ignore" }));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "agent-ui-chrome-"));
  started.push(spawn(process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--incognito", `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`, "--disable-features=PasswordLeakDetection", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--disable-background-timer-throttling", "about:blank"], { stdio: "ignore" }));
  for (const url of [`http://127.0.0.1:${CDP}/json/version`, `http://127.0.0.1:${APP}`]) for (let i = 0; i < 60; i++) { if (await fetch(url).then((r) => r.ok, () => false)) break; await sleep(250); }

  took("start");

  // ---- one window, and what can be done in it (a tab behind another one draws nothing, so it would wait for ever)
  const socket = async (url) => { const ws = new WebSocket(url); await new Promise((r) => (ws.onopen = r)); return ws; };
  const chrome = await socket((await fetch(`http://127.0.0.1:${CDP}/json/version`).then((r) => r.json())).webSocketDebuggerUrl);
  const tab = async () => {
    const made = new Promise((r) => { const n = Math.floor(Math.random() * 1e9), hear = (m) => { const d = JSON.parse(m.data); if (d.id === n) { chrome.removeEventListener("message", hear); r(d.result.targetId); } }; chrome.addEventListener("message", hear); chrome.send(JSON.stringify({ id: n, method: "Target.createTarget", params: { url: "about:blank", newWindow: true } })); });
    const ws = await socket(`ws://127.0.0.1:${CDP}/devtools/page/${await made}`);
    let id = 0; const waiting = new Map(); const errors = [];
    ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id) return waiting.get(d.id)?.(d.result);
      if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description ?? "exception");
      if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push(d.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300));
    };
    const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = (expression) => send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }).then((r) => r.result?.value);
    const shot = async (n) => fs.writeFileSync(path.join(shots, `${n}.png`), Buffer.from((await send("Page.captureScreenshot")).data, "base64"));
    const size = (width, height) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    const type = async (sel, text) => { await js(`document.querySelector(${JSON.stringify(sel)}).focus()`); await send("Input.insertText", { text }); };
    const click = (text, within = "button,a,[role=menuitem],[role=tab],summary,label") => js(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(within)})].find((b) => b.textContent.trim().startsWith(${JSON.stringify(text)}) && b.offsetParent !== null); e?.click(); return !!e; })()`);
    const press = (label) => js(`(() => { const e = [...document.querySelectorAll('[aria-label=${JSON.stringify(label)}]')].find((b) => b.offsetParent !== null); e?.click(); return !!e; })()`);
    const text = () => js("document.querySelector('main')?.innerText ?? document.body.innerText");
    const until = async (what, ms = 8000) => { for (let t = 0; t < ms; t += 150) { if (await js(what)) return true; await sleep(150); } return false; };
    const says = (words, ms) => until(`document.body.innerText.includes(${JSON.stringify(words)})`, ms);
    const key = async (name, code) => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: name, code: name, windowsVirtualKeyCode: code }); };
    const ask = async (question) => { await type("#composer", question); await sleep(60); await press("Send"); };
    // nothing wider than the screen, the page or the conversation; a table scrolls inside its own frame
    const fits = () => js("document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('main, main .overflow-y-auto')].every((e) => e.scrollWidth <= e.clientWidth)");
    await send("Runtime.enable"); await send("Page.enable"); await send("Emulation.setFocusEmulationEnabled", { enabled: true }); await size(1400, 1000);
    return { send, js, shot, size, type, key, click, press, text, until, says, ask, fits, errors, open: () => send("Page.navigate", { url: `http://127.0.0.1:${APP}` }) };
  };
  const { send, js, shot, size, type, key, click, press, text, until, says, ask, fits, errors, open } = await tab();

  await open();
  await until("!!document.querySelector('input[name=username]')"); await shot("01-login");
  check("With one ERP there is nothing to choose when signing in", !(await js("!!document.querySelector('input[name=erp]')")));
  await type("input[name=username]", "test"); await type("input[name=password]", "test"); await click("Sign in", "form button");
  check("Sign in opens the home screen", await says("What shall we work on?"));
  check("Home shows a question of each module", (await says("Outstanding fees")) && (await text()).includes("Attendance"));
  // the samples, in windows of their own while this one goes on
  const bad = [], queue = [...samples.entries()];
  const playback = Promise.all(Array.from({ length: samples.length ? 2 : 0 }, async () => {
    const t = await tab();
    await t.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await t.open(); await t.says("What shall we work on?");
    for (let next; (next = queue.shift()); ) {
      const [n, s] = next, before = t.errors.length;
      const dark = (on) => t.js(`document.documentElement.classList.toggle("dark", ${on})`);
      await t.size(1400, 1000); await t.press("New conversation"); await sleep(60); await t.ask(`sample ${n}: ${s.question}`);
      const done = await t.until(`!!document.querySelector('main [aria-label="Copy answer"], main [role=alert]')`, 8000);
      await sleep(350); const wide = await t.fits(); await t.shot(`m-${s.name}`);
      await t.size(390, 844); await dark(true); await sleep(150); const narrow = await t.fits(); await t.shot(`m-${s.name}-phone`); await dark(false);
      if (!done || !wide || !narrow || t.errors.length > before) bad.push(`${s.name}: ${!done ? "not shown" : !wide ? "too wide" : !narrow ? "too wide on a phone" : t.errors.at(-1)}`);
    }
  }));
  await shot("02-home");

  await ask("How much fee is outstanding?");
  check("A loading state shows while waiting", await until("!!document.querySelector('[role=status]')", 600));
  check("Figures, bars and a table are shown", await says("Show all 14"));
  await sleep(500); await shot("03-answer");
  await ask("only semester 3"); await until("document.querySelectorAll('table').length === 2");
  check("The lookup behind the last answer goes back with the next question", JSON.stringify(got.chats[1]?.messages.find((m) => m.context)?.context) === '{"tool":"fee_defaulters","args":{"semester":1}}', JSON.stringify(got.chats[1]?.messages.map((m) => m.context)));

  await ask("collect 6000"); await says("Total to receive"); await shot("04-form");
  await js("(() => { const s = [...document.querySelectorAll('select')].at(-1); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'Cheque'); s.dispatchEvent(new Event('change', { bubbles: true })); })()");
  check("A field that depends on another one appears", await says("Cheque number", 1500));
  await click("Collect fee ·", "form button"); await says("Saved.");
  const w = got.writes[0];
  check("Confirm posts to the ERP's own endpoint with the chosen scope", w?.method === "POST" && w.url === "/api/v1/fees/collect" && w.scope.join() === "10,2026,1" && w.body.student_id === 2 && w.body.fees_data?.tution_fee === 6000 && w.body.payment_mode === "Cheque", JSON.stringify(w));

  await ask("mark attendance"); await says("Student Three"); await js("document.querySelector('fieldset').scrollIntoView({ block: 'center' })"); await sleep(300); await shot("05-rows");
  check("The page itself does not scroll beside the conversation", await js("(() => { const m = document.querySelector('main'); return m.scrollHeight <= m.clientHeight; })()"));
  await click("Save", "form button"); await sleep(200);
  check("A form with choices left open is not sent", got.writes.length === 1);
  await js("(() => { const s = [...document.querySelectorAll('select')].filter((x) => !x.disabled).at(-1); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, '3'); s.dispatchEvent(new Event('change', { bubbles: true })); })()"); await sleep(100);
  await click("Save", "form button"); check("It says how many people are not chosen", await says("Choose for the other 2", 1500));
  await click("The rest present", "button"); check("The rest are filled in one press", await says("2 present, 1 absent", 1500));
  await click("Save", "form button"); check("A change outside the allow-list is refused by the app", (await says("This form is not complete. Nothing was saved.")) && got.writes.length === 1);

  await ask("attendance of a lecture"); await says("Student Five"); await click("All present", "button"); await says("2 present, 0 absent", 1500); await click("Save attendance", "form button"); await says("Saved.");
  await until("document.body.innerText.split('Saved.').length > 2", 4000);
  const list = got.writes[1];
  check("A list of people is posted one by one, with the ids of the lecture untouched", list?.method === "POST" && list.url === "/api/v1/attendance/save" && JSON.stringify(list.body.marks) === '[{"student_id":11,"code":"P"},{"student_id":12,"code":"P"}]' && list.body.period_id === "7###8", JSON.stringify(list));
  await ask("change the email"); await says("Student Six"); await js("(() => { const e = [...document.querySelectorAll('input')].find((i) => i.value === 'old@example.com'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, ''); e.dispatchEvent(new Event('input', { bubbles: true })); })()");
  check("A tall form that arrives is in view, under its question", await js("(() => { const q = [...document.querySelectorAll('[data-question]')].at(-1).getBoundingClientRect(), f = [...document.querySelectorAll('form.card')].at(-1).getBoundingClientRect(), b = document.querySelector('main .overflow-y-auto').getBoundingClientRect(); return q.top >= b.top && f.top < b.bottom - 200; })()"));
  await sleep(100); await shot("05b-edit"); await click("Save changes", "form button"); await until("document.body.innerText.split('Saved.').length > 3", 4000);
  const edit = got.writes[2];
  check("An emptied value of an edit form is removed, an untouched empty one is not sent", edit?.method === "PUT" && edit.url === "/api/v1/students/7" && edit.body.email === "" && !("city" in edit.body) && edit.body.address === "1 Road", JSON.stringify(edit));

  await ask("allot a room"); await says("Student Seven"); await click("Allot room", "form button");
  check("A save that only skipped everything is shown as refused, and the form stays open", (await says("Bed 2 in room 101 is already taken.")) && !(await text()).includes("0 allocated") && await js("[...document.querySelectorAll('form button')].some((b) => b.textContent.trim().startsWith('Allot room') && !b.disabled)") && got.writes[3]?.url === "/api/v1/hostel/allocation", JSON.stringify(got.writes[3]));

  await ask("requisition for paper"); await says("Quantity: Stapler"); await js("(() => { const e = [...document.querySelectorAll('label')].find((l) => l.textContent.startsWith('Quantity: A4 paper')).querySelector('input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, '12'); e.dispatchEvent(new Event('input', { bubbles: true })); })()");
  await sleep(100); await click("Add requisition", "form button"); await until("document.body.innerText.split('Saved.').length > 4", 4000); const items = got.writes[4];
  check("A line of a list is corrected in the form and keeps its item", items?.url === "/api/v1/inventory/requisitions" && JSON.stringify(items.body) === '{"items":[{"item_id":4,"item_qty":12},{"item_id":9,"item_qty":1}]}', JSON.stringify(items));

  await ask("bonafide for him"); await says("Check the certificate."); const shown = () => js("(() => { const p = document.querySelector('iframe[title=Bonafide]')?.contentDocument; return p ? `${p.querySelector('.no')?.textContent} ${p.querySelector('.cert-page img')?.getAttribute('src')?.slice(0, 15)} ${p.defaultView.getComputedStyle(p.querySelector('.no')).fontWeight}` : ''; })()");
  await until("document.querySelector('iframe[title=Bonafide]')?.contentDocument?.querySelector('.no')"); const seen = await shown(); await click("Issue certificate", "form button"); await says("Its number is 748.");
  await until("/748/.test(document.querySelector('iframe[title=Bonafide]')?.contentDocument?.body?.innerText ?? '')", 3000); const kept = await shown(); await shot("05c-certificate");
  check("A certificate is shown as the ERP saved it: its number, with the pictures of the preview", seen === "Certificate No. 747 data:image/gif; 700" && kept === "Certificate No. 748 data:image/gif; 700", `${seen} | ${kept}`);

  await ask("break the line"); check("A broken reply is said so", await says("stopped before it was complete", 9000) || await js("!!document.querySelector('main [role=alert]')"));

  await click("Agents", "nav button"); await says("Ready made"); await shot("06-agents");
  check("Ready-made agents are grouped by module", (await text()).includes("Attendance Desk") && (await text()).includes("Fee Assistant"));
  await type("input[type=search]", "attend"); await sleep(200);
  check("A module can be found by name", !(await text()).includes("Fee Assistant") && (await text()).includes("Attendance Desk"));
  await click("Create agent"); await until("!!document.querySelector('[role=dialog]')");
  await type("[role=dialog] input[required]", "My Desk"); await type("[role=dialog] textarea", "Help me");
  await click("Attendance", "[role=dialog] summary"); await sleep(150); await click("Attendance of a class", "[role=dialog] details[open] label"); await sleep(100); await shot("07-create");
  await click("Save agent", "[role=dialog] button"); await says("Agent saved");
  check("A new agent keeps the tools chosen by module", got.agents[0]?.tools.join() === "erp_help,class_attendance", got.agents[0]?.tools.join());
  await click("Use", "main button"); await until("!!document.querySelector('[aria-label=\"Choose agent, now My Desk\"]')"); await sleep(150); await ask("pending fees"); await says("Allow once"); await shot("08-permission");
  await click("Allow once"); check("Allow once repeats the question with that permission", (await says("is outstanding")) && got.chats.at(-1).allow?.join() === "fee_summary");
  await click("Tasks", "nav button"); await says("Changes your agents prepared"); check("Tasks lists prepared changes", (await text()).includes("Collect fee · Sample Student"));

  await click("Projects", "nav button"); await says("No projects yet"); await type("main form input", "Admissions 2027"); await sleep(60); await click("Create project", "main button"); await says("Empty", 1500);
  await click("pending fees", "aside button"); await sleep(250); await js("document.querySelector('[aria-label=\"Conversation options\"]').focus()"); await key("Enter", 13); await says("Move to Admissions 2027", 1500); await click("Move to Admissions 2027", "[role=menuitem]"); await says("Moved to Admissions 2027", 1500); await sleep(200);
  check("A conversation is moved to a project from its menu, by keyboard", (await text()).includes("Admissions 2027 /"));
  await click("Projects", "nav button"); await says("1 item", 1500); await click("Admissions 2027", "main button"); await click("New conversation here", "main button"); await sleep(250); await ask("How much fee is outstanding?"); await says("is outstanding"); await sleep(300);
  await click("Projects", "nav button"); check("A new conversation can start inside a project", await says("2 items", 1500)); await click("Admissions 2027", "main button"); await sleep(200); await shot("08b-projects");
  await click("Delete", "main button"); await sleep(150); await click("Delete", "[role=alertdialog] button"); await says("No projects yet", 1500); await click("Activity", "nav button"); await sleep(250);
  check("Deleting a project keeps its conversations", (await text()).includes("pending fees") && !(await js("sessionStorage.getItem('chats')")).includes('"project":"'));

  await press("Use dark mode"); await click("Home", "nav button"); await says("What shall we work on?"); await shot("09-dark-home");
  await click("How much fee is outstanding?", "main button"); await sleep(300); await shot("10-dark-answer");
  await size(390, 800); await sleep(400); await shot("11-mobile-dark");
  check("Nothing overflows on a phone: conversation", await fits());
  await press("Open navigation"); await sleep(400); await click("Agents", "[role=dialog] nav button"); await sleep(500); await shot("12-mobile-agents"); check("Nothing overflows on a phone: agents", await fits());
  await press("Open navigation"); await sleep(400); await press("Use light mode"); await click("Home", "[role=dialog] nav button"); await sleep(500); await shot("13-mobile-home"); check("Nothing overflows on a phone: home", await fits());
  check("No console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

  took("walk through the app");
  if (samples.length) {
    await playback; took("answers");
    check(`${samples.length} kinds of real answers are shown, wide and on a phone, without an error`, !bad.length, bad.join(" | "));
    if (fs.existsSync(path.join(folder, "modules.json"))) {
      modules = read("modules.json"); const before = errors.length, all = [];
      const everyone = async (within) => { const t = await js(`document.querySelector(${JSON.stringify(within)})?.innerText ?? ""`); return modules.filter((m) => m.agents.length && !t.toLowerCase().includes(m.title.toLowerCase())).map((m) => m.title); };
      await size(1400, 1000); await open(); await sleep(400); await says("What shall we work on?"); await sleep(500); all.push(await fits()); await shot("m-home");
      await click("Agents", "nav button"); await says("Ready made"); await sleep(400); all.push(await fits()); await shot("m-agents"); const lost = await everyone("main");
      await click("Create agent"); await until("!!document.querySelector('[role=dialog]')"); await sleep(400); await shot("m-create"); lost.push(...await everyone("[role=dialog]")); await press("Close"); await sleep(300);
      await size(390, 844); await sleep(300); all.push(await fits()); await shot("m-agents-phone");
      check(`All ${modules.length} modules of the ERP fit on the home, agents and create screens`, !lost.length && all.every(Boolean) && errors.length === before, [...lost, all.join()].join(", "));
    }
  }

  // ---- K12 and G2G: an ERP is chosen when signing in; each has its own sign-in, its own first answer and its own list of changes
  const three = `http://127.0.0.1:${APP + 1}`, faults = errors.length;
  for (let i = 0; i < 60; i++) { if (await fetch(three).then((r) => r.ok, () => false)) break; await sleep(250); }
  const enter = async (erp) => { await until("!!document.querySelector('input[name=erp]')"); await sleep(200); await click(erp, "label"); await sleep(100); await type("input[name=username]", "test@example.com"); await type("input[name=password]", "test"); await click("Sign in", "form button"); };
  const status = () => js("[...document.querySelectorAll('form.card [role=status], form.card [role=alert]')].at(-1)?.innerText");
  await size(1400, 1000); await send("Page.navigate", { url: three }); await says("What shall we work on?"); await sleep(300); await click("Sign out", "aside button"); await until("!!document.querySelector('input[name=erp]')"); await shot("14-login-three");
  check("With three addresses the ERP is chosen when signing in", await js("[...document.querySelectorAll('input[name=erp]')].map((e) => e.value).join()") === "he,k12,g2g");
  await enter("K12"); check("K12 signs in with its own login, and names the school and year", (await says("What shall we work on?")) && await js("/Test School/.test(document.body.innerText) && /2026-27/.test(document.body.innerText)")); await shot("15-k12");
  check("Conversations of HE are not shown in K12", !(await js("document.body.innerText.includes('pending fees')")));
  await ask("collect 6000"); await says("Total to receive"); await click("Collect fee ·", "form button"); check("The K12 receipt opens after Confirm", (await until("document.querySelector('iframe[title=\"Fee receipt\"]')?.contentDocument?.body.innerText.includes('Receipt No. : 5')")) && got.writes.at(-1).url === "/api/v1/agents/actions/collect" && got.writes.at(-1).scope.join() === "47,2026,3", JSON.stringify(got.writes.at(-1))); await sleep(300); await shot("16-k12-receipt");
  await js("[...document.querySelectorAll('[role=dialog] button')].find((b) => b.textContent.trim() === 'Close').click()"); await sleep(300);
  const n = got.writes.length; await ask("punch me in"); await until("document.querySelectorAll('form.card').length === 2"); await sleep(200); await click("Punch in", "form button"); await sleep(600);
  check("A change of another ERP is not one of K12's", got.writes.length === n && /not complete/.test(await status()), await status());
  const wrong = await js(`fetch("/api/chat", { method: "POST", headers: { "X-Erp": "g2g", "Content-Type": "application/json" }, body: '{"messages":[{"role":"user","content":"hello"}]}' }).then((r) => r.status)`);
  check("A page opened for one ERP is not answered by another", wrong === 409, String(wrong));
  await click("Sign out", "aside button"); await enter("G2G"); check("G2G asks for the code of a login with two-step sign-in", await until("!!document.querySelector('input[name=code]')")); await sleep(200); await shot("17-g2g-code");
  await type("input[name=code]", "123 456"); await click("Sign in", "form button"); check("The code signs in", (await says("What shall we work on?")) && await js("/Test Organisation/.test(document.body.innerText)"));
  await ask("punch me in"); await until("!!document.querySelector('form.card')"); await sleep(200); await click("Punch in", "form button"); await until("!!document.querySelector('form.card [role=status]') && !document.querySelector('form.card [role=status]').innerText.includes('Saving')");
  const punch = got.writes.at(-1); check("A punch is saved with the time of Confirm", punch.url === "/api/attendance/punch-in" && /^\d{4}-\d\d-\d\d$/.test(punch.body.punchin_date) && /^\d\d:\d\d:\d\d$/.test(punch.body.punchin_time), JSON.stringify(punch));
  await ask("I need leave"); await until("document.querySelectorAll('form.card').length === 2"); await sleep(200); await click("Send application", "form button");
  check("A refusal that G2G says with success is shown as a refusal", (await says("You already have leave on that day.")) && await js("!!document.querySelector('form.card [role=alert]')"), await status()); await shot("18-g2g");
  await click("Sign out", "aside button"); check("The ERP used last is chosen again", await until("document.querySelector('input[name=erp]:checked')?.value === 'g2g'")); check("No console errors with the three ERPs", errors.length === faults, errors.slice(faults).join(" | "));
  took("the other two ERPs");
} finally {
  stop();
}
console.log(`browser: ${passed}/${passed + failed}, screenshots in ${shots}`);
process.exit(failed ? 1 : 0);

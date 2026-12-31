# Agent

Workspace for asking an ERP questions with a model that runs offline. One app for three ERPs; the sign-in screen asks which one, when more than one is set up.

| ERP | Backend | What it knows |
|---|---|---|
| HE | `he_erp_new` | See [MODULES.md](MODULES.md) |
| K12 | `next_lms_erp` | Fees: billed, collected and pending, a student's fees and receipts, collection by day and payment mode, concessions, how-to help. Prepares: collect, cancel, refund, waiver |
| G2G | `hp_erp` | Leave, attendance, tasks and employees, each with its how-to help. Prepares: apply for, decide, cancel and withdraw leave; punch in and out, ask for and decide attendance corrections; create, assign, update and review tasks |

## Run

1. Ollama running, with `gemma4:e4b-it-qat` pulled (`OLLAMA_URL` / `OLLAMA_MODEL` in the backend `.env` change these). The model menu under the message box lists `OLLAMA_AGENT_MODELS` (default `gemma4:e4b-it-qat,qwen3.5:9b`); pull each one first.
2. The backend of each ERP you want to use:
   - `he_erp_new`: `php artisan serve --port=8010`
   - `next_lms_erp`: `php artisan serve --port=8020`
   - `hp_erp`: `php artisan serve --port=8030`
3. Here: `npm install`, then `npm run dev` and open http://localhost:3100. The addresses are in `.env.local` (`BACKEND_URL`, `K12_BACKEND_URL`, `G2G_BACKEND_URL`); an ERP without an address is not offered.

## Memory

`gemma4:e4b-it-qat` takes about 7 GB. On top of that Ollama's model server keeps what it has read: 55 MB for every 1,000 tokens, so 70 to 150 MB for each question, up to 8 GB. On a computer with 16 GB, answers then take a minute instead of 5 to 10 seconds. To limit it, set the Windows user variable `LLAMA_ARG_CACHE_RAM` to `1024` (megabytes) and restart Ollama. Tried on 31 Dec 2026 in a separate Ollama process with 7 questions and a limit of 150: with the limit the memory stayed the same from the third question on, without it every question added 72 MB. `ollama stop gemma4:e4b-it-qat` frees everything at once; the next question loads the model again.

## How it works

- `POST /api/v1/agents/chat` (Laravel, `AgentChatApiController`; in `hp_erp` `Platform\Agents\AgentChatController`) streams JSON lines: step, text, block, context, error, done. The three backends speak the same language, so nothing in the screens knows one ERP from another; names and labels that differ are in `lib/erp.ts`.
- One sign-in is one ERP. The page says with each request which ERP it was opened for, so a tab left open on one ERP never reads from or writes to another.
- The words of a question decide which module it is about; when they name none, the model chooses. The model then picks one of that module's tools and its arguments. Every figure, table and sentence about records is built in PHP from the ERP's own endpoints, with the signed-in user's rights.
- `context` is the lookup behind an answer. The browser keeps it on the message and sends it back, so "only semester 3" or "121" after "For which student?" needs no model.
- General questions, drafts and designs are answered by the model itself.

## Changes

The agent only prepares a form. The ERP's own endpoint runs when the person presses the confirm button, through `app/api/action/route.ts`. Every write this app can make is listed in `lib/actions/he.ts`, `lib/actions/k12.ts` and `lib/actions/g2g.ts`; nothing else can be sent. The model never writes.

## Add a module

HE, in `he_erp_new/app/Support/Agents`:

1. `XxxTools.php` extends `Module`. `StudentTools.php` and `AttendanceTools.php` show the pattern: constants (key, title, words, labels), `definitions()` (the tools as the model sees them), and one method for each tool (`student_list` is `studentList`). `Reads.php` has what they share: reading lists, finding a class or a person, tables and bars. `Words.php` reads class, period, numbers and limits from a message.
2. A tool that changes something returns `form()`, is listed in `ACTIONS` and `WRITES`, and gets one line in `lib/actions/he.ts` here.
3. Checks in `tests/Feature/Agents/<key>.php`, and fifteen real questions (English, Gujarati, Gujarati in English letters) in `questions/<key>.php`.
4. One line in `Modules::ALL`. Until then it can be tested with `AGENT_MODULE=XxxTools`, without the running app seeing it.

K12 (`next_lms_erp/app/Support/Agents`, `lib/actions/k12.ts`) and G2G (`hp_erp/app/Support/Agents`, `lib/actions/g2g.ts`) work the same way: a class that extends `Module`, one line in `Modules::ALL`, and its how-to steps in `resources/agent_guides/<key>.json`. `FeeTools.php` and `LeaveTools.php` show the pattern.

Nothing in the browser code changes: menus, ready-made agents, example questions and permissions come from the class.

## Tests

In `tests/Feature/Agents` of each backend. The database may be the live one, so every connection is opened read only, and files, mail and outgoing requests go nowhere. HE:

| Command | Checks |
|---|---|
| `php registry.php` | Every module is wired up, governed by a right, and in the browser's list of writes |
| `php words.php`, `php dates.php` | What is read straight from a message: class, person, limits; days and periods ("somvare", "5 to 7 January", "aaj sudhi") |
| `php routing.php` | Everyday questions of every module, and the module that has to answer each |
| `php shared.php` | What all modules get from the shared chat code, tried across modules: follow-ups, language, rights |
| `php fees.php`, `php students.php`, ... | Figures against SQL, forms against the ERP's own validation, rights. Parts can run at the same time: `php students.php figures` |
| `php ask.php students`, `php ask.php prompts` | Fifteen questions of one module, or every example question the app offers, to the real offline model. A second run waits for the first one. The model is unloaded after every twelve, see Memory |
| `npx tsc --noEmit`, `node tests/browser.mjs` (here) | Types, and the app in a real browser against a made-up ERP: HE in full, then signing in to K12 and G2G, their forms and the K12 receipt |
| `node tests/browser.mjs <screenshots> <samples>` | The same, and every kind of answer of the ERP's checks, on a wide screen and on a phone |

Samples are made by the checks themselves: `AGENT_SAMPLES=<folder> php students.php` keeps every answer there, with names, numbers, addresses and remarks replaced by x and 9. `AGENT_SAMPLES=<folder> php registry.php` adds the list of modules. Keep the folder outside both projects.

K12 and G2G:

| Command | Checks |
|---|---|
| `php registry.php` | Every module is wired up, governed by a right, and in the browser's list of writes |
| `php words.php`, `php dates.php`, `php guides.php` | What is read straight from a message: class, person, limits; days, months and years ("gaya varshe June ma"); how-to questions and the page each answer names |
| `php fees.php` (K12), `php leave.php`, `attendance.php`, `tasks.php`, `people.php` (G2G) | Figures against SQL, forms against the ERP's own rules, rights |
| `php talk.php`, `php agents.php` (G2G) | Everyday questions in English, Gujarati and Gujarati in English letters; ready-made and own agents |
| `php ask.php fees` (K12), `php ask.php` (G2G) | Real questions to the offline model, unloaded after every twelve as in HE |
| `php saves.php` | Every change, saved for real. Runs only on a scratch database: it refuses any database without the table `agent_scratch` |

`AGENT_SAMPLES=<folder>` works here as well, for `node tests/browser.mjs <screenshots> <samples>`.

## Your own agents

Agents page, "Create agent": name, instructions, what it may look up or prepare, ready questions. Saved by the backend in a file for each user (`storage/app/hyper-agents` in HE), not in a database table. An agent runs only when asked; there are no schedules.

## Not done yet

For HE, the changes that stay in the ERP (every module is in, see MODULES.md) and a first real Confirm on the live ERP; for K12 every module but Fees, for G2G every module but the four above (see [MODULES-K12-G2G.md](MODULES-K12-G2G.md), which also lists the faults seen in those ERPs); onboarding from the design; sending messages; conversations and projects on the server (they are kept in the browser tab, because they can contain student details).

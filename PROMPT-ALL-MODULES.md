# Extend the Agent app from Fees to every HE ERP module

## Goal

The Agent app answers questions and prepares changes for the **Fees** module today. Extend it to every module of the Higher Education ERP, at the same quality as Fees. A signed-in user should be able to ask about any module they have rights to, in English, Gujarati or romanized Gujarati, and get correct figures, the right report, how-to help, or a ready form to confirm.

Work on the existing applications. Do not create a new project.

| Part | Path | Role |
|---|---|---|
| Agent frontend | `D:\Vivek Work\next\hyper_agents` (Next 15, port 3100) | Chat, agents, result blocks, confirm forms |
| Backend | `D:\Vivek Work\laravel\he_erp_new` (port 8010) | `/api/v1`, rights, agent tools |
| ERP frontend | `D:\Vivek Work\next\he_erp_frontend` | Existing ERP screens. **Read only**, for reference |

**What "module" means here.** `hyper_agents` is a chat app, not a set of ERP pages. Implementing a module means adding its agent tools: lookups, reports, confirm-first changes and how-to help. Do not rebuild ERP list, form or master screens here. They already belong to `he_erp_frontend`.

The app is called just "Agent" in everything the user sees.

## Read these first

Backend (`he_erp_new`):
- `app/Http/Controllers/api/v1/AgentChatApiController.php`: chat flow, tool selection, follow-ups, permissions, streaming
- `app/Http/Controllers/api/v1/AssistantApiController.php`: `get()` calls the ERP's own endpoints with the user's rights
- `app/Support/Agents/FeeTools.php` and `FeeActions.php`: the reference module
- `app/Support/Agents/UserAgents.php`: tools a user-made agent may use
- `config/api_rights.php`: which menu right governs each endpoint
- `routes/api_v1.php`, `resources/assistant_guides/*.json`

Frontend (`hyper_agents`):
- `README.md`, `lib/agents.ts`, `lib/types.ts`
- `components/blocks.tsx`, `action.tsx`, `composer.tsx`, `screens/*`
- `app/api/action/route.ts`: the allow-list of writes

Someone else may be editing these projects. Check `git status` and re-read a file before you change it. Never overwrite work you did not make. Keep each file's existing line endings.

## Rules that must not be broken

**Correct data**
1. The model only chooses a tool and its arguments. PHP builds every figure, table and data sentence from the ERP's own `/api/v1` GET endpoints.
2. The model never supplies an amount, mark, date, ID or status for a change. Use only what the user typed or what the ERP returned.
3. Match a person exactly. A number matches only a whole enrollment number, employee code or mobile number, never part of one. If several people match, ask which one.
4. If a term, year or setup has no data, say so and explain what is missing. Do not show a misleading 0.
5. Fetch figures again on every question. Never repeat a figure from an earlier answer.

**Rights and isolation**
6. Every read and write goes through the ERP's own endpoint with the signed-in user's token, institute, year and term. Do not query tables directly to get around it.
7. An endpoint with no rule in `api_rights.php` is refused. Report the gap. Do not add it to `open` to make it work.
8. A user without the right gets a clear message, not an empty result.

**Changes**
9. The agent never writes. An action tool returns a form, the user presses Confirm, and the browser posts through the allow-list in `app/api/action/route.ts` to the existing ERP endpoint.
10. Add only the exact endpoints you need to that allow-list. No wildcards and no free-form paths.
11. Before preparing a form, read the ERP controller's validation and business rules and follow them step for step.

**Live system**
12. `.env` points to the **production** database and storage. Test with read-only transactions. Never submit a real form, send a real SMS or email, or upload a file.
13. No migrations, schema changes, seeding, deletes, commits, pushes or deploys without my explicit approval.
14. Do not print student or staff names, mobiles or other personal data in test output or reports.

**Offline model**
15. Use the Ollama models already installed (`gemma4:e4b-it-qat` by default, `qwen3.5:9b` as an option). College data must not go to any cloud model.

## Phase 1: Audit

Do not rely only on the module map below. Confirm it against the routes, `api_rights.php`, the menu table (`tblmenumaster`) and `he_erp_frontend/features`.

Create `D:\Vivek Work\next\hyper_agents\MODULES.md` as the single tracker, with one row per module:

`Module | API groups | Menu rights | Lookups | Reports | Changes | How-to guides | Missing in the API | Status | Test result`

Status is one of: not started, in progress, done, blocked (with the reason).

## Phase 2: Shared base, before any new module

`AgentChatApiController` is wired directly to `FeeTools`. Fix that first:

1. **Module contract.** Define one interface from what `FeeTools` already does: `definitions()`, `LABELS`, and `run(name, args, question)` returning `text`, `blocks` and `steps`. Add the module's name, keywords and list of change tools.
2. **Registry.** One place that lists all modules. Chat, permission labels, `UserAgents::TOOLS` and the frontend's agent and tool lists should all read from it, so a new module needs no edits in several places.
3. **Module router.** The model runs on CPU with an 8,192-token context, and the 10 fee tools already use about 2,400 tokens. Never show it every tool. Choose the module first, then show at most 10 to 12 tools:
   - first by clear keywords in all three language styles
   - then by the module of the current conversation, for follow-ups
   - then by a short model call that only picks a module name
   - if it is still unclear, ask the user one short question
4. **Shared helpers.** Move student, staff, class and period matching out of `FeeTools` only where a second module needs them.
5. **Cross-module questions**, such as "show attendance and pending fees of 121": run one tool from each module and show both results.
6. **Agents page.** Group tools by module. Agents that users have already saved must keep working.

Fees must behave exactly as before. Write its regression checks first, run them before and after this phase, and do not continue until they give the same results.

## Phase 3: Modules

Finish one module completely before starting the next. Parallel agents may work on separate modules only after Phase 2 is done. Each one edits only its own module files, and one coordinator edits the registry, allow-list and tracker.

For each module, build in this order:
1. **Lookups**: totals, lists with filters, one person or record
2. **Reports**: through the existing report endpoints
3. **How-to help**: where a screen is and how to do the task, checked against the real screens
4. **Changes**: the few everyday ones, confirm-first
5. **One or two ready-made agents**, with example questions that really work

Keep tools few and broad. One report tool with a `type` list is better than ten report tools. Do not mirror every endpoint.

### Module map (from the code: about 1,694 routes in 87 groups)

**Wave 1: most asked, mostly lookups**

| Module | API groups under `/api/v1` |
|---|---|
| Dashboard and analytics | `dashboard`, `group` |
| Students | `students`, `people` |
| Attendance | `attendance` |
| Admission | `admission` |
| Examination and results | `exam` |
| Timetable | `timetable` |
| Library | `library` |
| Remaining Fees | `fees/other`, `fees/scholarships`, `fees/masters`, `fees/deposit-refund`, `fees/cheque-reconciliation` |

**Wave 2: staff and campus**

| Module | API groups |
|---|---|
| HR, leave and staff attendance | `hr`, `hrms` |
| Payroll | `payroll`, `hr/payroll` |
| Hostel | `hostel` |
| Transport | `transport` |
| Inventory and assets | `inventory`, `records/assets` |
| Expenses and travel | `expenses`, `travel-trip`, `hr/travel-visits` |
| Communication | `comm`, `messages`, `desk` |
| Office and front desk | `office` |
| Certificates and convocation | `certificates`, `convocation` |

**Wave 3: academic and career**

| Module | API groups |
|---|---|
| Academic setup | `academic-masters`, `lookups` |
| LMS | `lms`, `assessment-tests` |
| OBE | `obe` |
| Faculty appraisal (PBAS) | `pbas` |
| Placement | `placement` |
| Internships | `internships` |
| Alumni | `alumni` |
| Staff learning | `staff-lms` |
| Competency and skills | `competency-*`, `capability-progress`, `assessment-cycles`, `development-plans`, `career-paths`, `certifications`, `certification-requirements`, `simulations`, `role-library`, `my-capability`, `my-assessments`, `my-certifications` |
| Recruitment and talent | `recruitment`, `onboarding`, `offboarding`, `performance`, `my-performance`, `my-interviews`, `mobility`, `compensation`, `talent-admin`, `talent-dashboard`, `employee-profiles` |

**Wave 4: administration**

| Module | API groups |
|---|---|
| Tasks and projects | `work`, `admin-tools/tasks` |
| Quality and grievances | `admin-tools` (`iqac`, `naac*`, `grievances`) |
| CRM and sales | `records`, `sales`, `sales-kit` |
| All reports | `reports` |
| Configuration | `setup`, `formbuilder`, `custom-modules`, `account-tools`, `manage-institute` |
| Users and rights | `people/users`, `rights` |

Leave out sign-in, public and system endpoints (`auth`, `account`, `agents`, `assistant`, `careers`, `candidate-test`, `ingestions`, `ai-runs`). Check `org-files` and `knowledge-graph` in the audit and decide where they belong. Place any group not listed here in the tracker, or record why it is left out.

**Known gap:** there is no general accounts or ledger API. Cover finance through fees reports, cheque reconciliation, petty cash, expenses and sales, and list the ledger as a missing backend requirement. Do not invent figures for it.

### Lookups only, until I approve changes

- Payroll runs and salary structures
- Marks, grades and publishing results
- User accounts, rights and institute settings
- Bulk updates, promotion, transfer and year rollover
- Sending SMS, email or app notifications (drafting the text is fine)
- Every delete

## Design

Use the Agent app's existing design and components. Fees is the reference.

- Show results with the existing blocks: `stats`, `bars`, `table`, `action`, `permission`, `document`. Add a new block type only when none of these fits, and make it reusable.
- Every answer needs a loading state, an empty state that explains why, and a readable error.
- Support dark mode, mobile width and keyboard use.
- Where the ERP already has a printed format (receipt, certificate, ID card, marksheet), show that exact format. Do not design a new one.
- No placeholder screens and no buttons that do nothing.

## Definition of done, for each module

1. **Figures**: main totals match a direct read-only SQL query for the same institute, year and term.
2. **Tool choice**: at least 15 questions (5 English, 5 Gujarati script, 5 romanized Gujarati) run on the default model. Record the pass count and every miss.
3. **Follow-ups**: "show only semester 3" and "what about his attendance?" keep the right person and filters.
4. **Rights**: a user without the right is refused, and a call without a login returns 401.
5. **Isolation**: one institute's user cannot see another institute's data.
6. **Changes**: the form is filled correctly, values the user did not type are left empty, and the payload matches the ERP's validation. Check this against a fake backend. Do not submit to the live one.
7. **Browser**: the flow works through the Next app in light, dark and mobile, with no console errors.
8. **Regression**: Fees and all finished modules still pass. `php -l` and `tsc --noEmit` are clean.
9. **Tracker**: `MODULES.md` is updated with real results.

Keep the checks as repeatable scripts, so each later module can run them again.

## When to stop and ask

Keep working through the phases. A plan alone is not the result. Stop only for:
- a production write, migration, delete, commit or deploy
- a change on the "lookups only" list
- a missing or conflicting right in `api_rights.php`
- a design decision that would change how Fees works

If one module is blocked, record it in the tracker and continue with the next.

## Final report

- Module inventory with the status of each
- Tools, changes and ready-made agents added, by module
- Menu and permission mapping
- Missing APIs and any database changes needed (proposed, not applied)
- Test results, including failures and anything not tested
- Response times on the offline model
- Security findings
- Screenshots with personal data hidden
- Remaining issues and recommended next steps

Say plainly what was not finished or not tested. Do not mark a module done if any check above was skipped.

**Start now:** do the Phase 1 audit, create `MODULES.md`, then build Phase 2 and prove Fees is unchanged before starting Wave 1.

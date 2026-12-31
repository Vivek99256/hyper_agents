# Agent modules for K12 and G2G: tracker

The same work as [MODULES.md](MODULES.md) does for HE, for the backends `next_lms_erp` (K12) and `hp_erp` (G2G). A module here means agent tools (lookups, reports, forms to confirm, how-to help), not ERP screens. Status of 31 Dec 2026.

## Done

| ERP | Module | Lookups and reports | Changes, each on Confirm | How-to guides |
|---|---|---|---|---|
| K12 | **Fees** | Billed, collected and pending by class, division, month or head, also for one kind of fee or without some classes; students with dues, those who have paid nothing and those who have paid all; one student's fees and receipts; one receipt by its number, or the one made last; collection by day, class, month or payment mode, also without a mode or two months side by side; the class, month or day with the most or the least; cancelled, refund, waiver and other-fee reports; fee structure | Collect a fee, cancel a receipt, refund, waiver. The receipt is the ERP's own | 33 |
| G2G | **Leave** | Balance of one person or of all, also of one leave type; requests, the next and the last one; who is away; reports by department, type, month or employee; holidays, also one by its name | Apply, approve or reject, send back, cancel, withdraw | 9 |
| G2G | **Attendance** | One person's days, one day of everybody, who came first or left last on a day, reports by department, day or month, correction requests | Punch in and out, ask for a correction, correct an employee's day, decide a correction | 8 |
| G2G | **Tasks** | Own, team or all tasks by status, date, priority, project or person; reports; one task; who has no unfinished task | New task, task for an employee, change of status, approve or send back | 8 |
| G2G | **Employees** | List by department, job role, user role or joining date; one record; who reports to whom | None | 5 |

G2G has no fees module, so it began with the HR modules. Every other module of K12 and G2G is not started.

## How it was tested

- Lookups: read only, on real records, against direct SQL and the ERP's own reports. K12 in schools 47, 195, 254 and 61; G2G in organisations 3, 6, 7 and 19.
- Changes: saved for real, but only in copies of the two databases on this computer with made-up people. Nothing was written to the live databases, and no message was sent.
- The app itself: in a real browser, signed in to K12 and G2G against those copies: sign-in, two-step code, forms, receipt, cancelling, leave, punch, tasks.
- An order with "not" in it ("don't approve ...", "receipt cancel na karo") opens no form. "Everybody except Accounts" and "class 5 sivay" leave that department or class out; anything else that cannot be left out is said in the answer.
- A school that bills once a year has no fee "of December". The Agent says so and shows what is due up to now, not ₹0.
- The real offline model (`gemma4:e4b-it-qat`, without a graphics card): K12 18 of 18 questions right, 2 seconds on average, because most are read from the words without the model. G2G 17 of the 18 questions that only the model can place, 28 seconds on average; the missed one ("who was the first to come in today") is now read from the words.
- Commands: see Tests in [README.md](README.md).

## Setting up

- `config/services.php` of both backends has an `ollama` block; without anything in `.env` it uses `http://127.0.0.1:11434` and `gemma4:e4b-it-qat`.
- K12: school and academic year are chosen in the Agent menu at the top left. Fees that are due are answered for the chosen year only; money received for any date.
- G2G: a login needs the two-step code when the ERP asks for it.
- The K12 receipt shows the school's logo only where the logo file is on the server.

## Faults in the ERPs seen while building

Reported, not changed. "Code" means found by reading the code and not tried on the screen; "Real data" means counted or seen in the records, or in what the ERP's own API answers.

**K12**

| Where | What happens | Seen in |
|---|---|---|
| Collect screen | A late fine typed by hand, and a discount typed without an approved concession, are in the total on the screen but are not saved | Code |
| Collect screen | Collection Amount is multiplied by the number of ticked months, and the total of a month may be shown wrong | Code |
| Collecting | A fee head without an active receipt book is left out without a word | Code |
| Collecting | The automatic late fine is never added | Code |
| Collecting | Dues of an earlier year are always recorded as paid in full | Code |
| Receipt | A payment with more than 14 month rows loses the later months on its receipt | Real data: 7 receipts |
| Change of class during the year | Receipts made in the old class are not counted, so the dues show again in full | Real data, school 195 |
| Dues | 3 to 5 students each in schools 47, 61 and 195 show nothing as paid although they have a receipt of this year. The Agent leaves them out of "who has paid nothing" and says so | Real data |
| Cancelling | A receipt number that exists as regular and as other fee is cancelled one part at a time; rows made in another class stay active; a cancelled additional fee is missing in the cancel report | Code |
| Refund | Everybody except Admin-type profiles is refused | Code |
| Refund | The limit ignores earlier refunds, and pressing Save twice makes two refunds | Code |
| `fees_refund_report` | The route points to a method that does not exist | Code |
| Rights | Collecting, cancelling and refunding are not checked against the menu rights, because the menu links have changed since | Code |
| Fees Intelligence | Outstanding is too low by the late fine that was collected | Code |
| Additional fee | A head paid twice in one month may be counted once | Code |
| Online payment | Opens only for Razorpay | Code |
| NACH files | S3 has the bank codes of one school written into it; S1 uses the fixed date 11-02-2017 and the amount 25000 | Code |
| Defaulter report | Reads the whole school first, so it is slow | Code |
| Old receipts | Can be opened but not printed | Code |
| School 61 | The head "2025-2026" has a wrong `other_fee_id` | Real data |
| School 76 | "-" can be printed as the PAN | Code |
| Logins | Six "Super Admin" logins belong to no school, so the Agent cannot open for them. It says so | Real data |
| Lesson plans | `app/Services/LessonPlanning/ChapterLessonPlanOrchestrator.php`, line 203, is a line left over from the merge of 28 December (commit `e7a27a87c`). PHP cannot load the file, so generating a lesson plan stops with an error, and `php artisan route:list` too | Tried: `php -l` |

**G2G**

| Where | What happens | Seen in |
|---|---|---|
| Leave balance | Days given to an employee one by one are ignored | Real data: organisation 7, 94 employees with 39 days each show 0; organisation 3, 5 employees |
| Leave balance | Is not enforced where no days are set up | Code |
| Leave approval | Organisation 7 has no leave roles, so nobody can approve until Leave Configuration > Roles & Access is opened and saved | Real data |
| Leave approval | "Waiting for me" is empty for an administrator, though 31 requests of organisation 3 can only be decided by one; its approval chain has a reporting manager step and nobody with that role | Real data |
| Leave year | Organisations with an academic year "2025" that runs to 31-03-2027 use Apr 2025 to Mar 2026 on the leave screens: 40 leaves of 2026 in organisation 3 fall outside it, and a leave for today would be refused | Real data |
| Leave screens | Still offer deleted employees | Real data: organisation 7, 102 of 196 |
| Leave rows | Two rows of organisation 6 have no status | Real data |
| Rights | The HR role of organisation 3 has no View on the leave, directory and task pages | Real data |
| Attendance grid | Rows without any punch count as "recorded", though they are absences or Sundays | Real data: organisation 7, August, 586 rows |
| Attendance percentage | Can go above 100% | Real data: 109.52% |
| Monthly attendance report | Misses a leave that covers the whole month, and counts deleted holidays | Code |
| Attendance KPI | Takes 30 leave days for everybody, and any punch row as present | Code |
| "Today" | Follows UTC, so until 5:30 in the morning it is still yesterday | Code |
| "My team" | Means `employee_id` in tasks and `reporting_manager_id` in leave | Code |
| Tasks | 990 of the 1,023 tasks of organisation 7 belong to people who are not active staff; 476 tasks of organisation 3 are saved under 2026 while its login year is 2025 | Real data |
| Task workspace | 1.7 to 7 seconds for a page of 100 tasks | Real data, organisation 6 |
| Employees | Most have no joining date and no employee code | Real data: organisations 3, 6 and 19 |
| Sign-in tokens | Old rows named "Session Token" are still stored and need a clean-up | Real data |

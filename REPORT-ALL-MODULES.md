# Agent app: all modules, final report

31 December 2026. The plan is [PROMPT-ALL-MODULES.md](PROMPT-ALL-MODULES.md), the running tracker is [MODULES.md](MODULES.md).

## In short

- 35 of 35 modules are done and open in the app. Bulk tools (rollover and bulk update) was left out on purpose: it only changes data.
- A person asks in English, Gujarati or Gujarati typed in English letters. The offline model only chooses what to look up; every figure comes from the ERP at that moment, with the rights of the person who asks.
- Nothing was saved to the live ERP while building or testing. No form was confirmed on it, nothing was sent, no migration was run, nothing was committed, pushed or deployed.
- **What needs you:** two certificate templates that hold another student's details and private documents that colleagues can see (both under Security), a first real Confirm that you watch, and the four decisions at the end.

## 1. Modules and their status

"Checks" compare the answers with direct read-only SQL and run every form through the ERP's own validation in a database session that cannot write. "Model" is fifteen questions (five English, five Gujarati, five in English letters) put to the offline model.

| Module | Status | Checks | Model | Seconds |
|---|---|---|---|---|
| Fees | done | 34/34 | 15/15 | - |
| Dashboard and analytics | done | 17/17 | 15/15 | 7 |
| Students | done | 43/43 | 15/15 | - |
| Attendance | done | 48/48 | 15/15 | - |
| Admission | done | 105/105 | 15/15 | 6 |
| Examination and results | done | 76/76 | 15/15 | 12 |
| Timetable | done | 156/156 | 15/15 | 6 |
| Library | done | 110/110 | 15/15 | 3 |
| Other fees, scholarships and fee setup | done | 131/131 | 15/15 | 7 |
| HR, leave and staff attendance | done | 109/109 | 15/15 | 7 |
| Payroll | done | 130/130 | 15/15 | 4 |
| Hostel | done | 80/80 | 15/15 | 5 |
| Transport | done | 68/68 | 15/15 | 48 |
| Inventory and assets | done | 281/281 | 15/15 | 9 |
| Expenses and travel | done | 369/369 | 15/15 | 2 |
| Communication | done | 75/75 | 15/15 | 13 |
| Office and front desk | done | 119/119 | 15/15 | 11 |
| Certificates and convocation | done | 84/84 | 15/15 | 9 |
| Academic setup | done | 98/98 | 15/15 | 9 |
| LMS | done | 128/128 | 15/15 | 12 |
| OBE | done | 102/102 | 15/15 | 5 |
| Faculty appraisal (PBAS) | done | 70/70 | 15/15 | 10 |
| Placement | done | 124/124 | 15/15 | 13 |
| Internships | done | 130/130 | 15/15 | 8 |
| Alumni | done | 60/60 | 15/15 | 8 |
| Staff learning | done | 97/97 | 15/15 | 9 |
| Competency and skills | done | 101/101 | 15/15 | 9 |
| Recruitment and talent | done | 115/115 | 15/15 | 10 |
| Organisation | done | 105/105 | 15/15 | 7 |
| Tasks and projects | done | 166/166 | 15/15 | 2 |
| Quality and grievances | done | 310/310 | 15/15 | 4 |
| CRM, sales and support | done | 171/171 | 15/15 | 10 |
| All reports | done | 64/64 | 15/15 | 4 |
| Configuration | done | 83/83 | 15/15 | 2 |
| Users and rights | done | 109/109 | 15/15 | 2 |
| Bulk tools | left out | - | - | - |

## 2. Lookups, changes and ready-made agents

| Module | Lookups | Changes to confirm | Ready-made agents |
|---|---|---|---|
| Fees | Fee totals; Students with pending fees; One student's fees and receipts; Collection in a period; Cancel, refund, waiver, other-fee reports | Collect a fee; Cancel a receipt; Refund a fee; Give or change a waiver | Fee Assistant, Fee Follow-up, Collection Reporter |
| Students | How many students; Lists of students; Student birthdays; One student's details; Discipline, health, optional subjects | Add a student; Change a student's details; Add a health record | Student Desk |
| Attendance | Who was present on a day; Attendance of a class; One student's attendance; Lectures of a day, marked or not | Mark attendance of a lecture | Attendance Desk |
| Dashboard | The college at a glance; What is on today; Institutes side by side | - | College Brief |
| Admission | How many applicants, and seats; Lists of applicants; One applicant's application; Documents of applicants; Admission offers; Admission fee of applicants; Enquiry, form, confirmation and follow-up reports | Verify an applicant's document | Admission Desk, Enquiry Counsellor |
| Examination | Exams, dates and marks not entered; Result of a class; One student's result; Exam forms, hall tickets, seating, grade scale | - | Result Desk, Exam Office |
| Timetable | Timetable of a class; One lecturer's timetable; Which lecturers are free; Lectures a week, by subject or lecturer; Lecture timings; Proxies and extra lectures | Add a proxy; Add an extra lecture | Timetable Desk |
| Library | Books, copies and who has them; Books on loan, due, overdue or returned; One student's library books | Issue a book; Return a book; Renew a book | Library Desk |
| Other fees and setup | Other-fee receipts and totals; Scholarships; Deposits held, refund requests and refunds; One student's deposit; Cheques to clear, cleared or returned; Fee heads, structure, late fee, receipt books, banks | Collect another fee; Ask for a deposit refund | Deposit Desk, Other Fees Desk |
| HR and leave | Staff by department, job title or gender; One employee's details, leave and attendance; Staff attendance; Who is on leave, leave applications; Holidays | Apply for leave; Approve or reject leave; Add a holiday | HR Desk, Leave Desk |
| Payroll | One employee's salary, payslip and dues; Salary structures, and who has none; Payroll of a month or year; PF, PT, TDS and other heads; Bank sheet of the payroll | - | Payroll Desk |
| Hostel | Hostels, warden, rooms and empty rooms; Who lives in the hostel; One student's hostel room; Hostel visitors | Allot a hostel room; Add a hostel visitor; Note that a visitor has left | Hostel Desk |
| Transport | Vehicles, drivers and free seats; Routes, stops and times; Students by bus, route or stop; One student's bus and stop; Rates by distance | Give a student a bus and stop | Transport Desk |
| Inventory | Stock of items; Requisitions; Who has which item; Purchase orders, quotations, direct purchases; Vendors, defective items, warranty, assets | Add a requisition; Approve or reject a requisition | Store Keeper |
| Expenses | Expense claims; Advances for expenses; Expense categories and their limit; Travel visits | Make an expense claim; Approve or reject an expense claim | Expense Desk |
| Communication | Calendar: events and holidays; Circulars, notices and college information; SMS sent; Student leave, consents, messages from parents; Parent meetings; SMS, leave and consents of one student | Add to the calendar | Communication Desk |
| Office | Visitors and the front desk; Inward and outward letters, files; Petty cash spent | Add a visitor; Check out a visitor; Add a petty cash entry; Add an inward letter; Add an outward letter | Front Office |
| Certificates | Certificates issued; One student's certificates; Which certificates can be made; Convocation: date, fee and last date; Convocation registrations | Issue a certificate | Certificate Desk, Convocation Desk |
| Academic setup | Courses, semesters, divisions and batches; Subjects of a class; Class teachers; What is missing in the setup | Make a lecturer class teacher | Academic Office |
| LMS | Assignments and who has submitted them; Chapters, study material and virtual classes; Lesson plans; Doubts, portfolio and notifications; Question bank, online exams and leaderboard; One student's LMS work | Answer a doubt; Give an assignment | LMS Helper |
| OBE | Course and programme outcomes; CO-PO map; Attainment of the outcomes; Feedback on the outcomes; What is missing for OBE | - | Outcome Desk |
| Faculty appraisal | PBAS entries: papers, books, STTP, awards ...; One person's PBAS form and score; PBAS forms of a department; Compliance library | Add an entry to your PBAS form | Appraisal Desk, My PBAS |
| Placement | Placement figures and packages; Placed, unplaced and registered students; One student's placement; Companies and follow-ups; Campus drives, applicants and rounds; Job offers, trainings and other placement lists | Add a company for placement; Note a talk with a company | Placement Desk |
| Internships | Internship opportunities; Internship applications; Students on an internship; One student's internship; Logbooks, marks, vivas and documents that wait; Internship policy | Approve or reject an internship application | Internship Desk |
| Alumni | Alumni list; One alumnus | Add an alumnus | Alumni Desk |
| Staff learning | Courses for the staff; Who is enrolled, has finished or is late; One employee's training; Training sessions; Training certificates; Trainers and training vendors; Simulations | Enrol in a course for the staff | Training Desk, My Training |
| Competency | Frameworks, competencies and what a job role needs; Skill gaps of the staff; One employee's skills, certificates and plans; Staff certifications: running out, missing, to verify; Skill assessments, results and what waits for a decision; Development plans and career paths | Add an action to a development plan | Skills Desk |
| Recruitment and talent | Job openings; Candidates and their offers; Interviews of candidates; Who joins and who leaves; Performance reviews and goals; Internal jobs, promotions and transfers; Pay revisions and bonuses | Schedule an interview | Hiring Desk, Talent Desk |
| Organisation | The institute's own company profile; Centres; Department profiles and heads; Organisation documents and policies; Disciplinary cases of the staff; How job roles and competencies are linked | - | Institute Desk |
| Tasks and projects | Tasks of the staff; Projects and workstreams; Task calendar; Who changed what in the tasks | Give a new task; Change the status of a task | Task Desk |
| Quality and grievances | Grievances: open, solved, about what; NAAC criteria, scores and documents; IQAC data | Raise a grievance; Answer a grievance: status and who solved it | Quality Desk |
| CRM and support | Leads, deals, tickets, invoices and other CRM lists; One customer with everything about it; Sales overview | Add a lead; Add a support ticket | Sales Desk, Support Desk |
| All reports | Which reports there are; One report by its name | - | Report Desk |
| Configuration | How far the ERP is set up; SMS gateway, e-mail and biometric devices; Custom fields of a screen; Templates, request types and other lists of the settings; One dynamic report | - | ERP Setup Desk |
| Users and rights | Logins and user profiles; One person's login; Rights on the screens of the ERP; Access log and last use of the ERP; Menu of the mobile app | - | Login and Rights Desk |

Everything on the "lookups only" list stays so: payroll runs and salary structures, marks and publishing results, logins, rights and institute settings, bulk updates, sending SMS, e-mail or app messages, and every delete.

## 3. Menu and permissions

Every read and every save goes through the ERP's own address with the token, institute, year and term of the person who is signed in, so the ERP itself decides. Without the right the answer is a sentence that says so, never an empty list.

The Agent's own four addresses (the chat and your saved agents) are in the `open` list of `config/api_rights.php`, so every signed-in user reaches them; what a question reads is still checked by the rights above. No address of the ERP was added to that list.

| Module | ERP addresses it reads | Menu right that opens them |
|---|---|---|
| Fees | Fees Collect, Other Fees Collect, Fees Refund, Fees Waiver, Additional Fees Mapping, Fees Status Report, Fees Overall Report, Fees Defaulter Report, Fees Structure Report, Fees Cancel, Fees Collection Report, Fees Cancel Report, Fees Refund Report, Fees Waiver Report and 10 more | Collect a fee: Fees Collect (add); Cancel a receipt: Fees Cancel (add); Refund a fee: Fees Refund (add); Give or change a waiver: Fees Waiver (add) |
| Students | Add/Edit Student, Search/View Student, Bulk Student Update, Transfer Student, Bulk Batch Update, Map Optional Subjects, Student Strength Report, Student Infirmary, Student Health, Student Vaccination, Student Height Weight, Student Discipline | Add a student: Add/Edit Student (add) or Search/View Student (add); Change a student's details: Search/View Student (edit) or Add/Edit Student (edit); Add a health record: Student Health (add) |
| Attendance | Overall Attendance Report, All Subject Semesterwise Report, Subjectwise Detailed Semester Report, Student Attendance | Mark attendance of a lecture: Student Attendance (add) |
| Dashboard | Add/Edit Student, Search/View Student, Bulk Student Update, Transfer Student, Bulk Batch Update, Map Optional Subjects, Fees Collection Report, Fees Status Report, Fees Overall Report, Fees Defaulter Report, Fees Cancel Report, Fees Refund Report, Fees Waiver Report, Additional Fees Report and 13 more | - |
| Admission | Application Review, Merit / Selection, Offer / Seat Allocation, Confirmation Checklist, Admitted Students, Document Verification, Admission Fee, Admission Workflow Reports, Admission Inquiry Report, Admission Registration Report, Admission Without Confirmation Report, Admission Confirmation Report, Inquiry Followup Report | Verify an applicant's document: Document Verification (add) |
| Examination | Exam Creation, Mark Entry, Result Report, Result Excel Downloads, Generate Grade Card, Answer Sheet Upload, Barcode Templates, Exam Schedule, Exam Form, Seating Arrangement, Grade Master, Semester Grade Mapping, Result Master | - |
| Timetable | Create Timetable, View Classwise Timetable, View Facultywise Timetable, Create Periods, Proxy Management, Assign Extra Lecture | Add a proxy: Proxy Management (add); Add an extra lecture: Assign Extra Lecture (add) |
| Library | Book Resources | Issue a book: Book Resources (add); Return a book: Book Resources (add); Renew a book: Book Resources (add) |
| Other fees and setup | Fees Collection Report, Fees Status Report, Fees Overall Report, Fees Defaulter Report, Fees Cancel Report, Fees Refund Report, Fees Waiver Report, Additional Fees Report, Other Fees Report, Other Fees Cancel Report, Student Breakoff Report, Cheque-Cash Report, Cheque Reconciliation, Fees Structure Report and 27 more | Collect another fee: Other Fees Collect (add); Ask for a deposit refund: Deposit Refund - Search Student (add) or My Deposit Refund Requests (add) |
| HR and leave | Leave Type Master, Holiday, Leave Authorisation, My Leave, Designation, Attendance, Salary Stucture, Leave Dashboard, Leave Reports, My HR, Monthly Attendance Report, Attendance Report, Early Going Report | Apply for leave: Leave Authorisation (add); Approve or reject leave: Leave Authorisation (edit); Add a holiday: Holiday (add) |
| Payroll | Salary Stucture, Payroll Type, Monthly Payroll, Employee Ledger, My HR, Monthly Payroll Report, User Payroll History, Bankwise Payroll Report, Form 16 | - |
| Hostel | Hostel Room Allocation, Hostel Report, Hostel Master, Building Master, Floor Master, Room Master, Visitor Report, Visitor Details | Allot a hostel room: Hostel Room Allocation (add); Add a hostel visitor: Visitor Details (add); Note that a visitor has left: Visitor Details (edit) |
| Transport | Add Vehicle, Add Route, Add Stop, Map Route-Bus, Map Route-Stop, Student Transport Mapping, Add Driver/Conductor, Add Tranport Rate | Give a student a bus and stop: Student Transport Mapping (add) |
| Inventory | Inventory Master Setup, Item Category Master, Item Sub Category Master, Inventory Item Master, Tax Master, Vendor Master, Requisition Form, Requisition Form Approved, Item Quotation, Generat PO, Negotiate PO, Item Receivable, Inventory Allocation, Inventory Return and 6 more | Add a requisition: Requisition Form (add); Approve or reject a requisition: Requisition Form Approved (edit) |
| Expenses | Expense Approvals, Expense Dashboard, Employee Advances, Advance Summary, Unpaid Expense Claims, Expense Categories, My Expenses, Travel Visit | Make an expense claim: My Expenses (add); Approve or reject an expense claim: Expense Approvals (add) |
| Communication | Calendar, Circular, Exam Schedule, Photo Video Gallary, About US, Send SMS Report, Send SMS Parents, SMS Template, Leave Application, Consent Report, Delete Consent, Parent Communication, Parent Meeting Time Slot, Parent Meeting Attended Status | Add to the calendar: Calendar (add) |
| Office | Add Visitor, Visitor Report, Front Desk, Add Inward, Add Outward, Physical File Location, Petty Cash, Petty Cash Master, Place Master | Add a visitor: Add Visitor (add); Check out a visitor: Add Visitor (add); Add a petty cash entry: Petty Cash (add); Add an inward letter: Add Inward (add); Add an outward letter: Add Outward (add) |
| Certificates | Student Certificate Report, Student Certificate, Convocation Management | Issue a certificate: Student Certificate (add) |
| Academic setup | (every signed-in user), Assign Class Lecturer, Class Lecturer Report, Subject Semester Mapping, Create Subject, Division Planner | Make a lecturer class teacher: Assign Class Lecturer (add) or Assign Class Lecturer (edit) |
| LMS | All Courses, Assignment, Assignment Submission, Annotate Assignment, Online Exam (MCQs  Based), Worksheet, Project, Lesson Planning, Monthly Plan, Lecturer Diary, Social & Collaborative, Virtual Classroom, Leader Board, Leader Board Master and 7 more | Answer a doubt: Social & Collaborative (add); Give an assignment: Assignment (add) |
| OBE | Course Outcome, Program Outcome, Mapping CO/PO, Outcome Attainment, Add OBE Course Detail, Employer Feedback, Alumni Feedback, HOD Feedback, Principal Feedback | - |
| Faculty appraisal | Dashboard, API Form, Published / Presented Papers, Lock/UnLock Data, View data and input ACR, Institute Detail | Add an entry to your PBAS form: Published / Presented Papers (add) or Lectures, Seminars, Tutorials (add) or Reading/Instructional material Prepared (add) and 12 more |
| Placement | Dashboard, Placement Seasons, Companies, Job Drives, Profile Verification, Reports | Add a company for placement: Companies (add); Note a talk with a company: Companies (add) |
| Internships | Opportunities, Applications & Allocation, Internship Records, Logbook / Diary, Evaluation, Report & Viva, Completion & Credit, Internship Policy & Types | Approve or reject an internship application: Applications & Allocation (add) |
| Alumni | Alumni Management | Add an alumnus: Alumni Management (add) |
| Staff learning | My Learning, Overview, Learning Catalog, Course Builder, Sessions & Calendar, Certificates & Records, Team Progress, Assignments, Administration & Governance, Simulation Learning | Enrol in a course for the staff: My Learning (add) or Overview (add) or Assignments (add) |
| Competency | Frameworks & Requirements, Competency Library, Role Explorer, Dashboard, Gap Inbox, Capability Progress, Employee Profiles, Certifications, Competency Assessments, Development & Career Paths, Approvals & Audit Trail, My Capability, My Competency Assessment, My Certifications | Add an action to a development plan: Development & Career Paths (add) |
| Recruitment and talent | Recruitment, My Interviews, Onboarding, Offboarding, Performance Reviews, My Performance, Mobility and Succession, Compensation | Schedule an interview: Recruitment (add) |
| Organisation | Organization Profile, Centers, Department Management, Disciplinary Library, My Department Documents, Health and Governance, Competency Relationships, Enterprise Brain | - |
| Tasks and projects | My Tasks, Task Management Dashboard, Projects & Workstreams, Dependencies & Workstreams, Reports & Analysis, Status Management, Priority Management, Manage Task, Task Calendar, Task Audit Log | Give a new task: My Tasks (add) or Task Management Dashboard (add) or Projects & Workstreams (add) and 3 more; Change the status of a task: My Tasks (add) or Task Management Dashboard (add) or Projects & Workstreams (add) and 5 more |
| Quality and grievances | Grievance Management, Grievance Report, NAAC, Master Report, Score Report, IQAC Portal | Raise a grievance: Grievance Management (add); Answer a grievance: status and who solved it: Grievance Management (edit) |
| CRM and support | Leads, Opportunities & Deals, Tickets, Support Reports, Service Contracts, Campaigns, Customer Organizations, Contacts, Products, Services, FAQ, Command Center, Sales Reports, Quotes and 11 more | Add a lead: Leads (add); Add a support ticket: Tickets (add) or Support Reports (add) |
| All reports | Admission Inquiry Report, Admission Registration Report, Admission Without Confirmation Report, Admission Confirmation Report, Inquiry Followup Report, Inward Report, Outward Report, Class Lecturer Report, Proxy Report, Todays Proxy Report, User Report, Access Log Report, Salary Structure Report, Monthly Payroll Report and 16 more | - |
| Configuration | SMS API Master, SMTP, Bio Matrix, Field Settings, Placement Status, Admission Category Master, Room Type Master, Dynamic Report, Template Management, Form Builder, (Admin profile only) | - |
| Users and rights | Users Profile, User Profile Masters, User Report, Access Log Report, (Admin profile only), (every signed-in user) | - |

## 4. What the ERP has no address for

Proposed only. Nothing was added to the ERP's database or its rights.

| Module | Missing |
|---|---|
| Fees | General accounts ledger: no API |
| Dashboard and analytics | Comparing two years: `dashboard` and `group/overview` give one year at a time. The ERP's own pass rate is left out: in institute 133 it shows 1.4%, because 27,581 of 27,981 marks have no percentage stored |
| Students | Birthday and category summaries: worked out from the student list |
| Attendance | The whole college only for the last marked day (from the dashboard); the reports are for one class at a time, so the agent adds up at most 12 classes and otherwise asks which |
| Admission | New enquiry entry has no API (old ERP screen). In both institutes only Admin has the menu right and the admission role together, so nobody else can verify a document. Institute 133 has no seats and no admission fee structure: the answer says "not set" |
| Examination and results | SGPA, CGPA, SPI and a backlog list do not exist in the ERP. No GET endpoint returns a marksheet or hall ticket to print. Institute 133 has no grade scale for 2026 and no menus for exam forms and seating |
| Timetable | Free rooms: no API. Free lecturers: no API either, worked out from the plan the ERP makes for a proxy (1 to 5 s). The ERP counts a lecturer's load and free time over the whole year, not the term, and the answer says so. HOD and Assistant Professor cannot read employee codes, so they give a name |
| Library | Reservation, lost or damaged copies, fines, loans to staff: no API, and the agent says so. Loans exist only in institute 1 |
| Other fees, scholarships and fee setup | Cancelled other-fee receipts (institute 133 has 16) and who still owes another fee. `fees/other` and `fees/scholarships` stop at 100 rows and `fees/masters/breakoff` at 250 without saying so. Nobody in the database has the right to cheques; scholarships open only in institute 1, deposits only in 133 |
| HR, leave and staff attendance | Employee Investment: no API. An employee with only My Leave cannot apply: `POST hrms/leaves` needs the leave-apply right. The reject button of the ERP's own Leave Dashboard always fails, because the API asks for a remark that the screen does not send. Cancelling leave, leave types, days given, office hours and punches stay in the ERP |
| Payroll | Payslips and salary certificates exist only as a PDF behind a POST, so the answer names the screen. `reports/payroll-bankwise` leaves out inactive staff while `reports/monthly-payroll` keeps them. In institute 133 the Principal is refused `hr/payroll`, `hr/ledger` and `hr/my` |
| Hostel | Beds in a room, mess, hostel attendance, leave, gate pass and complaints: not in the ERP, and the agent says so. The Available Room Report is worked out from the rooms |
| Transport | `reports/van-*` refused: their menu pages are off. Live location, bus pass, fuel, service, insurance and licence: not in the ERP, and the agent says so |
| Inventory and assets | Asset capitalisation and depreciation have no API; the ERP lists keep no day of return and no name of who handed an item out or approved an order; a requisition filter of one person is broken in the ERP (see Gaps) |
| Communication | No backend code saves a parent's answer to a consent. In institute 133 the Admin has no right to `comm/consents/report`, and the Principal none to `desk/sms-templates`; in institute 1 the Admin has none to `desk/*` |
| Office and front desk | No balance of the petty cash, only what was spent. The Admin of institute 133 has no right to the visitor, front desk and petty cash reports: longer periods of visitors are then read day by day, 31 days at most, and the answer says so. The front desk shows everybody except an Admin only their own visits. The visitor report stops at 2,000 rows |
| Certificates and convocation | An issued certificate cannot be opened again. No template and no API for a leaving or transfer certificate (`tblstudent_tc_details`); no requests for certificates; convocation registrations only class by class |
| Academic setup | Syllabus Import and whether a subject is theory or lab have no API. No guide for adding a course or a semester |
| LMS | No guide for giving homework. Lists stop at 1,000 to 2,000 rows without a total; an assignment does not say who gave it. No login has the right to the homework list (institute 1 has 120 entries), so the answer says that and shows the assignments. No LMS right for Assistant Professor (133) and Principal (1); the menu of the question bank is switched off |
| OBE | No guide for the CO-PO map and the attainment weights. Feedback lists stop at 500 rows; nobody in institute 133 has the right to feedback |
| Faculty appraisal (PBAS) | `exam-duties` and `industrial-trainings`: their menu page does not exist, so nobody can use them. No address says who has started the form, and the ERP answers one person at a time, so above 30 people a department is asked for |
| Placement | Seven student-side pages have no API (profile, drives, applications, rounds, offers, notices, training); rights only for the Admins, and lookups for the Principal of institute 133; data only in 133 |
| Internships | No endpoint lists waiting logbook entries, marks or documents over all internships (one request each, at most 100); the dashboard and policy pages write a default policy when read, so the dashboard is not used; only the Admins have the right, the Placement Coordinator does not |
| Staff learning | Only Admin profiles have the LMS menus, so lecturers, HODs and Principals are refused even their own learning; institute 133 has no learning data; nobody can be asked for another person's coming sessions |
| Competency and skills | Of the logins tried only the Admins may read these; nobody in institute 1 has a job role, so gaps, missing certificates and career steps were checked with made-up rows; institute 133 has only the five levels |
| Recruitment and talent | Of the logins tried only the Admins may read these; data only in institute 1; candidate tests, succession plans and talent pools have a guide only; Talent Dashboard and Talent Administration have neither |
| Organisation | Documents have no expiry date. Found in the audit; was not in the map |
| Tasks and projects | Institute 133 has no tasks or projects yet and the audit log is empty; lecturers of institute 1 have no Task Management menu; the warning about webhooks was tried with made-up data only |
| Quality and grievances | No answer text, kind or day of solving for a grievance, and no GET for one; NAAC criteria 2 to 7 have sections only; IQAC data only in institute 1, its telephone columns are too small for ten digits; the Admin of 133 has no right to the grievance report and Admin 971 none to IQAC |
| CRM, sales and support | Only the Admins have any CRM right; data only in institute 1; no date is kept for some events, so the nearest one is used; the other CRM screens have no how-to guide |
| All reports | A report is hidden from a login without its menu right. The ERP has no list of parents who are not on the app. Its lists stop at 2,000 rows, so missing documents is read class by class (8 to 18 s) |
| Configuration | Setup status shows only whether a module has data (the expected totals are missing); nobody has `formbuild.list`, so forms are refused; request types, admission categories, room types, SMTP and app menu have data only in institute 1 |
| Users and rights | The ERP stores no last sign-in; the access log holds only the old ERP pages and at most 2,000 entries; most logins see only their own login and rights |
| Bulk tools | Left out: only bulk changes, nothing to ask about |

**No database change is needed, and none was made.** What would open more to the Agent is a matter of rights and code, not of new tables:

- Rights rows for pages that nobody can open today: the PBAS entry kinds "exam duties" and "industrial trainings", the two van reports, LMS homework and custom forms.
- The Internships right for the Placement Coordinator, whose work it is.
- In code: the four faults of the ERP that matter most are the private documents (Security, item 2), the SMS gateway that keeps sending when switched off, the requisitions of one person in Inventory, and the pass rate on the dashboard.

Faults of the ERP that were found on the way are in the tracker under "Gaps found", with the effect of each.

## 5. Test results

Last run, 31 December 2026:

- **5,494 checks in 40 scripts** against direct SQL and the ERP's own validation: all pass. The last full run had one failure (the CRM list of "implementation items" was also taken for an Inventory question, because of the word "items"); it was fixed and checked again.
- **Fifteen questions of each of the 35 modules** to the offline model: 15 of 15 in the last run of every module. First runs often gave 11 to 14; the misses were fixed in the wording rules or the tool descriptions and asked again. These questions were also used to tune the wording, so a question nobody has tried can do worse than 15 of 15 suggests.
- **Questions that name no module:** 15 of 15.
- **The example questions the app itself offers:** 187 of 188 opened the right lookup or form. The one miss, the Attendance example "Show students with attendance below 75% in semester 3", was answered in words that one time; asked five more times it opened the right list every time.
- **Second model, `qwen3.5:9b`** (fifteen fee questions): 14 of 15. It answered the Gujarati question about today's collection in words instead of looking it up, and it is slower than the default model.
- **Which module a question goes to:** 664 written and example questions against the words of all modules together: none went to a wrong module.
- **Code:** `php -l` on 95 PHP files and the TypeScript check report nothing. The browser walk, light and dark, wide and phone, reports no console error.

"Right" for the model means the right lookup or form with the right arguments. The figures in an answer are not written by the model; they are what the SQL checks compare.

**Not tested**

- A real Confirm on the live ERP. Every form was accepted by the ERP's own rules up to the first write to the database; the write itself never ran.
- The print dialog of the browser, and a login that belongs to several institutes for Hostel and Transport.
- Data that exists nowhere: cheques, attainment levels and a few other lists were checked with made-up rows. The tracker names them in each row.

## 6. Response times on the offline model

Measured on this computer (no use of a graphics card was set up), one question at a time, with the ERP's live database behind it. From the 188 example questions, of which 93 needed the model:

| | Seconds |
|---|---|
| First question about a module, middle value | 21 |
| Next question about the same module, middle value | 3 |
| Nine of ten are done within | 31 |
| Slowest | 48 |
| Fee question with `qwen3.5:9b`, middle value | 30 |

- The model reads a module's list of lookups once and keeps it. A question about another module has to be read in again, which is where the longer times come from.
- The other 95 example questions need no model: a plain rule or a written guide answers them at once.
- The first question after the model was unloaded also waits until it is in memory again, about 20 seconds.
- Per module the averages are in the table of section 1. Transport's 48 seconds were measured while the computer was short of memory.

## 7. Security

1. **Other students' details in certificates (institute 1).** Certificate templates 48 "MYSY Fresh" and 52 "Hall Ticket" have the details of a real student typed into them. Everybody who gets one of these certificates sees them. Please correct the two templates before they are used again.
2. **Private documents are listed to colleagues.** On the department documents screen the ERP lists a document marked "Only me" (title, file name, owner and web address) to everyone in the same department. Opening an uploaded file is refused, but a web address in the list can be opened. The Agent leaves such documents out. The fix is one condition in `ToolApiController::files()`; it is proposed, not applied.
3. The limit on requests was shared by all users who came through the web app. It is fixed for the Agent. The ERP's own assistant still has it until `WEB_PROXY_SECRET` is set on both sides.
4. The browser can send only the changes on a fixed list: exact addresses, no deletes. One other address is used that is not a plain read: the preview of a certificate, which saves nothing.
5. The offline model runs on this computer. No college data goes to a cloud model.
6. While building, some personal details appeared in the working output on this computer: the wording of twelve certificate templates (two with a real student's details), the names of the signing staff and one student's name, number and class; three enrollment numbers without a name and part of one K12 student's name; about thirty names or parts of names of members of the staff (seventeen of them in one list of institute 133); the account name of an institute's administrator; one vendor's contact number; one leave reason without a name; about ten rows of feedback of institute 1 with names, organisations and comments; while building Placement, four students' names with numbers, three trainers' and twelve mentors' names; and two role mailboxes of the IQAC record, partly masked. None of it is in a project file, and nothing was sent anywhere.
7. One read-only query of ours ran for about two minutes on the live server and was stopped. Another program, not ours, runs searches of a minute and more on `ai_audit_logs` and `ai_agent_runs`.

## 8. Screenshots

194 contact sheets in [report-screens](report-screens/), at least two for every module: the real app on a wide screen (light) and on a phone (dark). The app ran against a made-up ERP that replays the answers of the checks, with names, numbers, addresses, e-mails and remarks replaced by x and 9.

## 9. What is left

- **Watch a first real Confirm.** Start with something small, such as giving yourself a task, then check it in the ERP.
- **Commit the work.** Nothing is committed. In `he_erp_new` (branch `vivek`) the Agent is new files plus changes in ten files that existed before: `AssistantApiController.php`, `AssistantGuides.php`, `config/api_rights.php`, `config/services.php`, `routes/api_v1.php` and five files under `resources/assistant_guides`. `hyper_agents` is not under version control at all, so a mistake there cannot be undone.
- A condition typed in Gujarati script cannot be compared letter by letter with what the model added. The answer names the conditions it used: read that line.
- Where a sentence speaks of two subjects, the model chooses which to look up, and it can choose wrongly. Asking with the module's word ("fees", "placement") settles it.
- A few conditions are named as not applied instead of being applied, such as trips longer than some hours.
- "TCS ni offer" is read as an admission offer; "offers from TCS" works.
- The checks of the demo institute's admission part will fail from 20 January 2027 until its admission page has been opened once.
- Some module files are longer than planned (Users and rights 1,341 lines), and a few small text helpers are copied between modules. A later tidy-up can move them into the shared base.
- Every module answers with the model that is on this computer, one question at a time. A faster computer or a graphics card would shorten the waiting.

**Needs your decision**

1. Discipline notes and infirmary visits: saving one also sends a message to the parent's app, so the Agent only shows them. May it save them?
2. Ollama keeps up to 8 GB of read questions in memory. The Windows variable `LLAMA_ARG_CACHE_RAM=1024` and a restart of Ollama limit this. Your own Ollama was not changed.
3. May the one condition be added that hides "Only me" documents from the department list (Security, item 2)?
4. The Admin of institute 133 has no right to scholarships, cheques, alumni, convocation, exam forms, seating, IQAC, houses, homework and three desk reports. Is that intended?

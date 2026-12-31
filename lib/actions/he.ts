import type { Endpoints } from ".";

/**
 * The only writes this app can make in HE, each to the ERP's own endpoint, which checks rights and figures itself. {id} is the record the form is about.
 * One line for each entry of WRITES in he_erp_new/app/Support/Agents/*Tools.php; `php tests/Feature/Agents/registry.php` there compares the two.
 */
export const he: Endpoints = {
  collect: { method: "POST", path: "fees/collect" },
  cancel: { method: "POST", path: "fees/cancel" },
  refund: { method: "POST", path: "fees/refunds" },
  waiver: { method: "POST", path: "fees/waivers" },
  // students
  add_student: { method: "POST", path: "students" },
  edit_student: { method: "PUT", path: "students/{id}" },
  add_health_record: { method: "POST", path: "students/health" },
  // attendance
  mark_attendance: { method: "POST", path: "attendance/save" },
  // admission
  verify_admission_document: { method: "POST", path: "admission/documents/{id}/verify" },
  // timetable
  add_proxy: { method: "POST", path: "timetable/proxies" },
  add_extra_lecture: { method: "POST", path: "timetable/extra-lectures" },
  // library
  issue_book: { method: "POST", path: "library/issue" },
  return_book: { method: "POST", path: "library/return" },
  renew_book: { method: "POST", path: "library/circulation/{id}/renew" },
  // hostel
  allot_room: { method: "POST", path: "hostel/allocation" },
  add_hostel_visitor: { method: "POST", path: "hostel/visitors" },
  hostel_visitor_out: { method: "PUT", path: "hostel/visitors/{id}" },
  // transport
  assign_transport: { method: "POST", path: "transport/mapping" },
  // hr and leave
  apply_leave: { method: "POST", path: "hrms/leaves" },
  decide_leave: { method: "PUT", path: "hrms/leaves/{id}/decision" },
  add_holiday: { method: "POST", path: "hrms/holidays" },
  // communication
  add_event: { method: "POST", path: "comm/calendar" },
  // office
  add_visitor: { method: "POST", path: "office/visitors" },
  check_out_visitor: { method: "POST", path: "office/visitors/{id}/check-out" },
  add_petty_cash: { method: "POST", path: "office/petty-cash" },
  add_inward: { method: "POST", path: "office/inward" },
  add_outward: { method: "POST", path: "office/outward" },
  // other fees and setup
  collect_other_fee: { method: "POST", path: "fees/other/collect" },
  request_deposit_refund: { method: "POST", path: "fees/deposit-refund/requests" },
  // certificates
  issue_certificate: { method: "POST", path: "certificates/issue" },
  // alumni
  add_alumnus: { method: "POST", path: "alumni" },
  // lms
  reply_doubt: { method: "POST", path: "lms/doubts/{id}/replies" },
  add_assignment: { method: "POST", path: "lms/assignments" },
  // academic setup
  assign_class_teacher: { method: "POST", path: "academic-masters/class-teachers" },
  change_class_teacher: { method: "PUT", path: "academic-masters/class-teachers/{id}" },
  // tasks and projects
  add_task: { method: "POST", path: "work/tasks" },
  change_task_status: { method: "POST", path: "work/tasks/{id}/status" },
  add_office_task: { method: "POST", path: "admin-tools/tasks" },
  change_office_task: { method: "PUT", path: "admin-tools/tasks/{id}" },
  // faculty appraisal
  add_pbas_entry: { method: "POST", path: "pbas/entries/papers" },
  add_pbas_lectures: { method: "POST", path: "pbas/entries/lectures" },
  add_pbas_materials: { method: "POST", path: "pbas/entries/materials" },
  add_pbas_expert_lectures: { method: "POST", path: "pbas/entries/expert-lectures" },
  add_pbas_books: { method: "POST", path: "pbas/entries/books" },
  add_pbas_research_projects: { method: "POST", path: "pbas/entries/research-projects" },
  add_pbas_research_individuals: { method: "POST", path: "pbas/entries/research-individuals" },
  add_pbas_project_guides: { method: "POST", path: "pbas/entries/project-guides" },
  add_pbas_sttps: { method: "POST", path: "pbas/entries/sttps" },
  add_pbas_awards: { method: "POST", path: "pbas/entries/awards" },
  add_pbas_admin_duties: { method: "POST", path: "pbas/entries/admin-duties" },
  add_pbas_events: { method: "POST", path: "pbas/entries/events" },
  add_pbas_industrial_visits: { method: "POST", path: "pbas/entries/industrial-visits" },
  add_pbas_memberships: { method: "POST", path: "pbas/entries/memberships" },
  add_pbas_community_activities: { method: "POST", path: "pbas/entries/community-activities" },
  // staff learning
  enrol_in_course: { method: "POST", path: "staff-lms/learn/{id}/enrol" },
  assign_staff_course: { method: "POST", path: "staff-lms/assignments" },
  // recruitment and talent
  schedule_interview: { method: "POST", path: "recruitment/interviews" },
  // competency
  add_development_action: { method: "POST", path: "development-plans/{id}/actions" },
  // placement
  add_company: { method: "POST", path: "placement/companies" },
  add_follow_up: { method: "POST", path: "placement/companies/{id}/communications" },
  // internships
  decide_internship_application: { method: "POST", path: "internships/applications/decision" },
  // crm and support
  add_lead: { method: "POST", path: "records/leads" },
  add_ticket: { method: "POST", path: "records/tickets" },
  // quality and grievances
  add_grievance: { method: "POST", path: "admin-tools/grievances" },
  reply_grievance: { method: "PUT", path: "admin-tools/grievances/{id}" },
  // inventory
  add_requisition: { method: "POST", path: "inventory/requisitions" },
  decide_requisition: { method: "PUT", path: "inventory/approvals" },
  // expenses
  claim_expense: { method: "POST", path: "expenses/mine/claims" },
  decide_expense: { method: "POST", path: "expenses/claims/{id}/decision" },
};

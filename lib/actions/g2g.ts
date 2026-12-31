import type { Endpoints } from ".";

/**
 * The only writes this app can make in G2G, each to the ERP's own endpoint, which checks rights itself. {id} is the record the form is about.
 * One line for each entry of WRITES in hp_erp/app/Support/Agents/*Tools.php; `php tests/Feature/Agents/registry.php` there compares the two.
 */
export const g2g: Endpoints = {
  // leave
  apply_leave: { method: "POST", path: "leave/requests" },
  decide_leave: { method: "POST", path: "leave/requests/{id}/decision" },
  cancel_leave: { method: "POST", path: "leave/requests/{id}/cancel" },
  withdraw_leave: { method: "DELETE", path: "leave/requests/{id}" },
  // attendance
  punch_in: { method: "POST", path: "attendance/punch-in" },
  punch_out: { method: "POST", path: "attendance/punch-out" },
  correct_attendance: { method: "POST", path: "attendance/regularisations" },
  correct_employee_attendance: { method: "POST", path: "attendance/admin/corrections" },
  decide_correction: { method: "POST", path: "attendance/regularisations/{id}/decision" },
  // tasks
  create_task: { method: "POST", path: "task-management/my-tasks/quick" },
  assign_task: { method: "POST", path: "task-management/legacy-tasks/idempotent" },
  update_task: { method: "PATCH", path: "task-management/my-tasks/{id}/status" },
  review_task: { method: "PATCH", path: "task-management/workspace/{id}/approval" },
};

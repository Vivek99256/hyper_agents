import type { Endpoints } from ".";

/**
 * The only writes this app can make in K12. next_lms_erp has no JSON endpoints for its fee screens, so these four run the screens' own code there and answer in JSON.
 * One line for each entry of WRITES in next_lms_erp/app/Support/Agents; `php tests/Feature/Agents/registry.php` there compares the two.
 */
export const k12: Endpoints = {
  collect: { method: "POST", path: "agents/actions/collect" },
  cancel: { method: "POST", path: "agents/actions/cancel" },
  refund: { method: "POST", path: "agents/actions/refund" },
  waiver: { method: "POST", path: "agents/actions/waiver" },
};

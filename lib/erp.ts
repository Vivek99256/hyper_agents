/** The ERPs this app works with. One sign-in is for one of them; HE when nothing says which. */
export type ErpKey = "he" | "k12" | "g2g";
type Erp = {
  /** On the sign-in screen and in Settings. */
  name: string; about: string;
  /** What a login belongs to, and whose records the answers are about. */
  place: string; records: string;
  /** The account name the ERP asks for. */
  account: { label: string; type: "text" | "email" };
  /** Examples in the forms for one's own agent and for a project. */
  example: { name: string; role: string; task: string; project: string };
};
export const ERPS: Record<ErpKey, Erp> = {
  he: {
    name: "HE", about: "College ERP", place: "Institute", records: "student", account: { label: "Username or email", type: "text" },
    example: { name: "Recovery Officer", role: "Accounts office", task: "Find students with pending fees and write a polite reminder in Gujarati.", project: "Admissions 2027" },
  },
  k12: {
    name: "K12", about: "School ERP", place: "School", records: "student", account: { label: "Email", type: "email" },
    example: { name: "Recovery Officer", role: "Accounts office", task: "Find students with pending fees and write a polite reminder in Gujarati.", project: "Admissions 2027" },
  },
  g2g: {
    name: "G2G", about: "Leave, attendance, tasks and employees", place: "Organisation", records: "employee", account: { label: "Email", type: "email" },
    example: { name: "Leave Desk", role: "HR office", task: "Show who is on leave and what waits for approval, and write a short reply in Gujarati.", project: "Appraisals 2027" },
  },
};
/** Sent with every request, so that a page opened for one ERP is never answered by, or saved in, another one that was signed in to later. */
export const erpHeader = (erp: ErpKey) => ({ "X-Erp": erp });

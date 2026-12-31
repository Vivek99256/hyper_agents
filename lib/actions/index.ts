import type { ErpKey } from "../erp";
import { g2g } from "./g2g";
import { he } from "./he";
import { k12 } from "./k12";

export type Endpoints = Record<string, { method: "POST" | "PUT" | "PATCH" | "DELETE"; path: string }>;
export const ENDPOINTS: Record<ErpKey, Endpoints> = { he, k12, g2g };

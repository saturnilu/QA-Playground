import { ACCOUNTS } from "./accounts.js";
import type { AccessOutcome } from "../pages/AccessPage.js";

export type Role = "guest" | "customer" | "admin";
export const roleAccount = {
  guest: undefined,
  customer: ACCOUNTS.charlie,
  admin: ACCOUNTS.admin
} as const;

const matrix: Record<string, Record<Role, AccessOutcome>> = {
  "/products":        { guest: "allowed",             customer: "allowed",            admin: "allowed" },
  "/cart":            { guest: "allowed",             customer: "allowed",            admin: "allowed" },
  "/checkout":        { guest: "redirected-to-login", customer: "redirected-to-cart", admin: "redirected-to-cart" },
  "/orders":          { guest: "redirected-to-login", customer: "allowed",            admin: "allowed" },
  "/profile":         { guest: "redirected-to-login", customer: "allowed",            admin: "allowed" },
  "/admin":           { guest: "redirected-to-login", customer: "forbidden",          admin: "allowed" },
  "/admin/products":  { guest: "redirected-to-login", customer: "forbidden",          admin: "allowed" },
  "/admin/users":     { guest: "redirected-to-login", customer: "forbidden",          admin: "allowed" }
};

function caseId(path: string, role: Role): string {
  if (role === "guest") return matrix[path].guest === "redirected-to-login" ? "TC-AUTH-008" : "TC-AUTH-AUTO-011";
  if (path === "/admin/products") return role === "customer" ? "TC-MGMT-008" : "TC-MGMT-005";
  if (path.startsWith("/admin")) return role === "customer" ? "TC-ADM-002" : "TC-ADM-001";
  if (path === "/checkout") return "TC-CHK-002";
  return "TC-AUTH-AUTO-011";
}

export const accessCases = Object.entries(matrix).flatMap(([path, perRole]) =>
  (Object.keys(perRole) as Role[]).map((role) => ({
    id: caseId(path, role),
    role,
    path,
    expected: perRole[role]
  }))
);

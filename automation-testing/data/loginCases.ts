import { ACCOUNTS } from "./accounts.js";

export interface LoginCase {
  id: string;
  title: string;
  email: string;
  password: string;
  expect: "success" | "required" | string;
}

const INVALID = "Invalid email or password.";

export const loginCases: LoginCase[] = [
  { id: "TC-AUTH-004", title: "valid customer credentials", email: ACCOUNTS.charlie.email, password: ACCOUNTS.charlie.password, expect: "success" },
  { id: "TC-AUTH-AUTO-001", title: "valid admin credentials", email: ACCOUNTS.admin.email, password: ACCOUNTS.admin.password, expect: "success" },
  { id: "TC-AUTH-AUTO-002", title: "email typed in UPPERCASE is still accepted", email: ACCOUNTS.charlie.email.toUpperCase(), password: ACCOUNTS.charlie.password, expect: "success" },
  { id: "TC-AUTH-005", title: "correct email, wrong password", email: ACCOUNTS.charlie.email, password: "WrongPassword123!", expect: INVALID },
  { id: "TC-AUTH-006", title: "unregistered email", email: "nobody@qaplayground.test", password: "Whatever123!", expect: INVALID },
  { id: "TC-AUTH-AUTO-003", title: "password is case-sensitive", email: ACCOUNTS.charlie.email, password: ACCOUNTS.charlie.password.toLowerCase(), expect: INVALID },
  { id: "TC-AUTH-010", title: "empty email and empty password", email: "", password: "", expect: "required" },
  { id: "TC-AUTH-AUTO-004", title: "empty password", email: ACCOUNTS.charlie.email, password: "", expect: "required" },
  { id: "TC-AUTH-AUTO-005", title: "empty email", email: "", password: ACCOUNTS.charlie.password, expect: "required" },
  { id: "TC-AUTH-AUTO-006", title: "SQL injection in the email field is rejected", email: "' OR '1'='1", password: "x", expect: "Please enter a valid email address." },
  { id: "TC-AUTH-AUTO-007", title: "SQL injection in the password field does not log in", email: ACCOUNTS.charlie.email, password: "' OR '1'='1", expect: INVALID }
];

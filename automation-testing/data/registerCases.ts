import { ACCOUNTS } from "./accounts.js";

export interface RegisterCase {
  id: string;
  title: string;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  expect: "success" | string;
}
const PW = "StrongPass123!";

export const registerCases: RegisterCase[] = [
  { id: "TC-AUTH-001", title: "valid information", name: "Auto Tester", email: "auto.{unique}@qaplayground.test", password: PW, confirmPassword: PW, expect: "success" },
  { id: "TC-AUTH-002", title: "name left empty", name: "", email: "auto.{unique}@qaplayground.test", password: PW, confirmPassword: PW, expect: "All fields are required." },
  { id: "TC-AUTH-002", title: "email left empty", name: "Auto Tester", email: "", password: PW, confirmPassword: PW, expect: "All fields are required." },
  { id: "TC-AUTH-002", title: "password left empty", name: "Auto Tester", email: "auto.{unique}@qaplayground.test", password: "", confirmPassword: "", expect: "All fields are required." },
  { id: "TC-AUTH-003", title: "email that is already registered", name: "Auto Tester", email: ACCOUNTS.charlie.email, password: PW, confirmPassword: PW, expect: "An account with that email already exists." },
  { id: "TC-AUTH-AUTO-008", title: "malformed email is rejected", name: "Auto Tester", email: "not-an-email", password: PW, confirmPassword: PW, expect: "Please enter a valid email address." },
  { id: "TC-AUTH-011", title: "confirm password does not match", name: "Auto Tester", email: "auto.{unique}@qaplayground.test", password: PW, confirmPassword: "Different123!", expect: "Passwords do not match."},
  { id: "TC-AUTH-012", title: "plus-addressed email (user+tag@...) is valid", name: "Auto Tester", email: "auto+{unique}@qaplayground.test", password: PW, confirmPassword: PW, expect: "success"}
];

export const fieldErrorCases = [
  { id: "TC-UI-007", title: "name left empty", name: "", email: "auto.{unique}@qaplayground.test", field: "name" },
  { id: "TC-UI-007", title: "wrong email format", name: "Auto Tester", email: "test.com", field: "email" }
].map((c) => ({ ...c, password: PW, confirmPassword: PW }));

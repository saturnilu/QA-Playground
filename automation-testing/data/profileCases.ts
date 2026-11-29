import { ACCOUNTS } from "./accounts.js";

export const profileCases = Object.entries(ACCOUNTS).map(([key, account]) => ({
  id: "TC-AUTH-009",
  title: `${key} sees role "${account.role}"`,
  account,
  expectedRole: account.role as string
}));

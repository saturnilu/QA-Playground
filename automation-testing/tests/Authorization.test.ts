import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { LoginPage } from "../pages/LoginPage.js";
import { AccessPage } from "../pages/AccessPage.js";
import { ProfilePage } from "../pages/ProfilePage.js";
import { useBrowser} from "../utils/testKit.js";
import { accessCases, roleAccount } from "../data/accessCases.js";
import { profileCases } from "../data/profileCases.js";
import { ACCOUNTS } from "../data/accounts.js";

describe("Authorization matrix: role x URL", () => {
  const browser = useBrowser();

  for (const c of accessCases) {
    test(`${c.id} - ${c.role} opens ${c.path} -> ${c.expected}`, async () => {
      const account = roleAccount[c.role];
      if (account) await new LoginPage(browser.driver).loginAs(account);
      assert.equal(await new AccessPage(browser.driver).visit(c.path), c.expected);
    });
  }

  test("TC-ADM-004 - Customer cannot open /admin, admin can open it after switching account", async () => {
    const loginPage = new LoginPage(browser.driver);
    const accessPage = new AccessPage(browser.driver);
    await loginPage.loginAs(ACCOUNTS.charlie);
    assert.equal(await accessPage.visit("/admin"), "forbidden", "customer");
    await loginPage.logout();
    await loginPage.loginAs(ACCOUNTS.admin);
    assert.equal(await accessPage.visit("/admin"), "allowed", "admin");
  });
});

describe("Profile role matches the account role", () => {
  const browser = useBrowser();

  for (const c of profileCases) {
    test(`${c.id} - ${c.title}`, async () => {
      await new LoginPage(browser.driver).loginAs(c.account);
      const profilePage = new ProfilePage(browser.driver);
      await profilePage.open();
      assert.equal(await profilePage.getRole(), c.expectedRole);
    });
  }
});

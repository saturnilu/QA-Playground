import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { LoginPage } from "../pages/LoginPage.js";
import { useBrowser} from "../utils/testKit.js";
import { loginCases } from "../data/loginCases.js";
import { ACCOUNTS } from "../data/accounts.js";
import { AccessPage } from "../pages/AccessPage.js";

describe("Login Tests (data-driven)", () => {
  const browser = useBrowser();

  for (const c of loginCases) {
    test(`${c.id} - Login: ${c.title}`, async () => {
      const loginPage = new LoginPage(browser.driver);
      await loginPage.open();
      await loginPage.login(c.email, c.password);

      if (c.expect === "success") {
        assert.equal(await loginPage.isLoggedIn(), true, "user should be logged in");
      } else if (c.expect === "required") {
        const message = await loginPage.getAnyFormError();
        assert.equal(await loginPage.isLoggedInNow(), false, "user must not be logged in");
        assert.match(message, /required/i, `expected a required field message, got "${message}"`);
      } else {
        assert.equal(await loginPage.getAnyFormError(), c.expect);
        assert.equal(await loginPage.isLoggedInNow(), false, "user must not be logged in");
      }
    });
  }

  test("TC-AUTH-007 / TC-AUTH-008 - Logout, then a protected page is no longer accessible", async () => {
    const loginPage = new LoginPage(browser.driver);
    await loginPage.loginAs(ACCOUNTS.charlie);
    await loginPage.logout();
    const outcome = await new AccessPage(browser.driver).visit("/orders");
    assert.equal(outcome, "redirected-to-login");
  });
});

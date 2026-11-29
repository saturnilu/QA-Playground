import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { RegisterPage } from "../pages/RegisterPage.js";
import { useBrowser} from "../utils/testKit.js";
import { registerCases, fieldErrorCases } from "../data/registerCases.js";

describe("Registration Tests (data-driven)", () => {
  const browser = useBrowser();

  for (const c of registerCases) {
    test(`${c.id} - Register: ${c.title}`, async () => {
      const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const input = {
        name: c.name,
        email: c.email.replace("{unique}", unique),
        password: c.password,
        confirmPassword: c.confirmPassword
      };

      const registerPage = new RegisterPage(browser.driver);
      await registerPage.open();
      await registerPage.register(input);

      if (c.expect === "success") {
        assert.equal(await registerPage.isRegistered(), true, "account should be created");
      } else {
        assert.equal(await registerPage.getAnyFormError(), c.expect);
        assert.equal(await registerPage.isRegistered(0), false, "no account should be created");
      }
    });
  }

  for (const c of fieldErrorCases) {
    test(`${c.id} - Register error message names the wrong field: ${c.title}`, async () => {
      const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const registerPage = new RegisterPage(browser.driver);
      await registerPage.open();
      await registerPage.register({ ...c, email: c.email.replace("{unique}", unique) });
      const message = await registerPage.getAnyFormError();
      assert.equal(await registerPage.isRegistered(0), false, "no account should be created");
      assert.match(message, new RegExp(c.field, "i"), `error message should mention "${c.field}", got "${message}"`);
    });
  }
});

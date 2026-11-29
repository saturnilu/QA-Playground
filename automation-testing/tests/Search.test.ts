import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { SearchPage } from "../pages/SearchPage.js";
import { useBrowser} from "../utils/testKit.js";
import { searchCases } from "../data/searchCases.js";

describe("Product Search Tests (data-driven)", () => {
  const browser = useBrowser();

  for (const c of searchCases) {
    test(`${c.id} - Search: ${c.title} ("${c.keyword}")`, async () => {
      const searchPage = new SearchPage(browser.driver);
      await searchPage.open();
      await searchPage.searchProduct(c.keyword);
      const visible = await searchPage.getVisibleProductNames();

      for (const name of c.mustInclude) {
        assert.ok(visible.includes(name), `"${name}" should be visible, but visible = [${visible.join(", ")}]`);
      }
      for (const name of c.mustExclude) {
        assert.ok(!visible.includes(name), `"${name}" should be hidden`);
      }
      if (c.mustInclude.length === 0) {
        assert.equal(visible.length, 0, `no product should match, but visible = [${visible.join(", ")}]`);
      }
    });
  }
});

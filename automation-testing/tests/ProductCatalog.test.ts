import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { ProductPage, SortOrder } from "../pages/ProductPage.js";
import { useBrowser} from "../utils/testKit.js";
import { CATEGORIES } from "../data/accounts.js";

const byBinary = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0); // SQLite default ordering

const sorts: { order: SortOrder; id: string; check: (values: any[]) => any[]; field: "price" | "name" }[] = [
  { order: "price_asc", id: "TC-SORT-001", field: "price", check: (v) => [...v].sort((a, b) => a - b) },
  { order: "price_desc", id: "TC-SORT-002", field: "price", check: (v) => [...v].sort((a, b) => b - a) },
  { order: "name_asc", id: "TC-SORT-AUTO-001", field: "name", check: (v) => [...v].sort(byBinary) },
  { order: "name_desc", id: "TC-SORT-AUTO-002", field: "name", check: (v) => [...v].sort(byBinary).reverse() }
];

describe("Product Catalog Tests", () => {
  const browser = useBrowser();

  test("TC-PROD-001 - Product catalog should display products", async () => {
    const productPage = new ProductPage(browser.driver);
    await productPage.open();
    assert.ok((await productPage.getProductCount()) > 0, "catalog should contain at least one product");
  });

  test("TC-SORT-004 - Price Low to High shows cheapest product first and most expensive last", async () => {
    const productPage = new ProductPage(browser.driver);
    await productPage.open();
    await productPage.sortBy("price_asc");
    const prices = await productPage.getProductPrices();
    assert.ok(prices.length > 1, "there should be products to compare");
    assert.equal(prices[0], Math.min(...prices), "first product should be the cheapest");
    assert.equal(prices[prices.length - 1], Math.max(...prices), "last product should be the most expensive");
  });

  for (const sort of sorts) {
    for (const category of ["", ...CATEGORIES]) {
      const label = category === "" ? "All categories" : category;
      test(`${sort.id} - Sort by ${sort.order} | ${label}`, async () => {
        const productPage = new ProductPage(browser.driver);
        await productPage.open();
        await productPage.filterByCategory(category);
        await productPage.sortBy(sort.order);
        const values = sort.field === "price" ? await productPage.getProductPrices() : await productPage.getProductNames();
        assert.ok(values.length > 0, "there should be products to compare");
        assert.deepEqual(values, sort.check(values), `products should be sorted by ${sort.order}`);

        if (category !== "") {
          const categories = await productPage.getProductCategories();
          assert.ok(categories.every((c) => c === category), `only ${category} products expected, got ${[...new Set(categories)]}`);
        }
      });
    }
  }
});

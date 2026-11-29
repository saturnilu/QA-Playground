import { describe, test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { LoginPage } from "../pages/LoginPage.js";
import { AdminProductPage, ProductInput } from "../pages/AdminProductPage.js";
import { ProductPage } from "../pages/ProductPage.js";
import { useBrowser} from "../utils/testKit.js";
import { ACCOUNTS } from "../data/accounts.js";
import { createCases, editCases } from "../data/adminProductCases.js";

const createdSkus: string[] = [];

function createTestProduct(overrides: Partial<ProductInput> = {}): ProductInput {
  const sku = `AUTO-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  createdSkus.push(sku);
  return {
    sku,
    name: "Automation Test Product",
    category: "Accessories",
    price: 29.99,
    stock: 20,
    description: "Created by Selenium automation",
    emoji: "✅",
    ...overrides
  };
}

describe("Admin Product Management Tests (data-driven)", () => {
  const browser = useBrowser();
  let adminProductPage: AdminProductPage;

  beforeEach(async () => {
    await new LoginPage(browser.driver).loginAs(ACCOUNTS.admin);
    adminProductPage = new AdminProductPage(browser.driver);
    await adminProductPage.open();
  });

  afterEach(async () => {
    while (createdSkus.length > 0) {
      const sku = createdSkus.pop()!;
      try {
        await adminProductPage.deleteBySku(sku);
      } catch (error) {
        console.warn(`Cleanup: could not delete test product ${sku}: ${(error as Error).message}`);
      }
    }
  });

  test("TC-MGMT-005 - Admin can open product management", async () => {
    const rows = await adminProductPage.getProductRows();
    assert.ok(rows.length > 0, "Admin product table should display products");
  });

  for (const c of createCases) {
    test(`${c.id} - Admin can add a product | ${c.category}, price ${c.price}, stock ${c.stock}`, async () => {
      const product = createTestProduct({ category: c.category, price: c.price, stock: c.stock });
      await adminProductPage.addProduct(product);
      const row = await adminProductPage.findProductBySku(product.sku);
      assert.ok(row, "Newly created product should appear in the table");
      const values = await adminProductPage.getRowValues(row);
      assert.equal(values.category, c.category);
      assert.equal(Number(values.price), c.price);
      assert.equal(Number(values.stock), c.stock);
    });
  }

  for (const c of editCases) {
    test(`${c.id} - Admin can edit product ${c.field} and it persists`, async () => {
      const product = createTestProduct();
      await adminProductPage.addProduct(product);
      const row = await adminProductPage.findProductBySku(product.sku);
      assert.ok(row, "Product should exist before editing");
      await adminProductPage.editProductField(row, product.sku, c.field, c.value);
      await adminProductPage.open(); 
      const saved = await adminProductPage.findProductBySku(product.sku);
      assert.ok(saved, "Product should still exist after editing");
      const values = await adminProductPage.getRowValues(saved);
      assert.equal(values[c.field], c.expected);
    });
  }

  test("TC-MGMT-007 - Edit changes only the edited field and the catalog shows the new data", async () => {
    const product = createTestProduct();
    await adminProductPage.addProduct(product);
    const row = await adminProductPage.findProductBySku(product.sku);
    assert.ok(row, "Product should exist before editing");
    const before = await adminProductPage.getRowValues(row);
    const newName = `Edited ${product.sku}`;
    await adminProductPage.editProductField(row, product.sku, "name", newName);
    await adminProductPage.open();
    const saved = await adminProductPage.findProductBySku(product.sku);
    assert.ok(saved, "Product should still exist after editing");
    assert.deepEqual(await adminProductPage.getRowValues(saved), { ...before, name: newName }, "only the name should change");
    const productPage = new ProductPage(browser.driver);
    await productPage.open();
    assert.ok((await productPage.getProductNames()).includes(newName), "catalog should show the new product name");
  });

  test("TC-MGMT-003 - Admin can delete a product", async () => {
    const product = createTestProduct();
    await adminProductPage.addProduct(product);
    const row = await adminProductPage.findProductBySku(product.sku);
    assert.ok(row, "Product should exist before deletion");
    await adminProductPage.deleteProduct(row);
    assert.equal(await adminProductPage.findProductBySku(product.sku), undefined);
  });

  test("TC-MGMT-004 - Duplicate SKU shows a friendly message, not a raw database error", async () => {
    await adminProductPage.submitNewProduct(createTestProduct({ sku: "ELEC-001" }));
    const pageText = await adminProductPage.getPageText();
    assert.ok(!/SQLITE|constraint|at .*\.js:\d+/i.test(pageText), `raw error leaked to the user: ${pageText.slice(0, 120)}`);
  });
});

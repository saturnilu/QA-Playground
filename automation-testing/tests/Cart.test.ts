import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { CartPage } from "../pages/CartPage.js";
import { useBrowser} from "../utils/testKit.js";
import { quantityCases } from "../data/cartCases.js";
import { PRODUCTS, money, toMoney } from "../data/accounts.js";

describe("Shopping Cart Tests", () => {
  const browser = useBrowser();

  test("TC-CART-001 - Add product to cart", async () => {
    const cartPage = new CartPage(browser.driver);
    const productName = await cartPage.addFirstAvailableProduct();
    await cartPage.open();
    const rows = await cartPage.getCartRows();
    assert.equal(rows.length, 1, "cart should have 1 product");
    assert.ok(productName, "a product with stock should be found");
    const rowName = await cartPage.getRowProductName(rows[0]);
    assert.ok(rowName.includes(productName), `cart should show "${productName}", got "${rowName}"`);
  });

  test("TC-CART-002 - Add multiple different products", async () => {
    const cartPage = new CartPage(browser.driver);
    await cartPage.addProductByName(PRODUCTS.mouse.name);
    await cartPage.addProductByName(PRODUCTS.keyboard.name);
    await cartPage.open();
    assert.equal((await cartPage.getCartRows()).length, 2);
  });

  test("TC-CART-003 - Out-of-stock product cannot be added", async () => {
    const cartPage = new CartPage(browser.driver);
    assert.equal(await cartPage.isAddToCartEnabled(PRODUCTS.outOfStock.name), false);
  });

  for (const c of quantityCases) {
    test(`${c.id} - Cart total: ${c.title}`, async () => {
      const cartPage = new CartPage(browser.driver);
      await cartPage.addProductByName(c.product.name);
      await cartPage.open();
      const [row] = await cartPage.getCartRows();
      await cartPage.updateQuantity(row, c.quantity);
      const [updated] = await cartPage.getCartRows();
      const expected = money(c.product.price * c.quantity);
      assert.equal(await cartPage.getQuantity(updated), String(c.quantity));
      assert.equal(toMoney(await cartPage.getLineTotal(updated)), expected, "line total");
      assert.equal(toMoney(await cartPage.getSubtotal()), expected, "subtotal");
    });
  }

  test("TC-CART-010 - Quantity and total are updated after changing quantity to 2", async () => {
    const cartPage = new CartPage(browser.driver);
    await cartPage.addProductByName(PRODUCTS.mouse.name);
    await cartPage.open();
    const [row] = await cartPage.getCartRows();
    await cartPage.updateQuantity(row, 2);
    const [updated] = await cartPage.getCartRows();
    assert.equal(await cartPage.getQuantity(updated), "2");
    assert.equal(toMoney(await cartPage.getLiveTotal()), money(PRODUCTS.mouse.price * 2), "cart total");
  });

  test("TC-CART-005 - Remove product from cart", async () => {
    const cartPage = new CartPage(browser.driver);
    await cartPage.addFirstAvailableProduct();
    await cartPage.open();
    await cartPage.removeFirstProduct();
    assert.equal(await cartPage.isCartEmpty(), true);
  });

  test("TC-CART-006 - Cart contents survive a page refresh", async () => {
    const cartPage = new CartPage(browser.driver);
    await cartPage.addProductByName(PRODUCTS.hub.name);
    await cartPage.open();
    await browser.driver.navigate().refresh();
    const rows = await cartPage.getCartRows();
    assert.equal(rows.length, 1, "cart should still have 1 product after refresh");
    assert.ok((await cartPage.getRowProductName(rows[0])).includes(PRODUCTS.hub.name));
  });

  test("TC-CART-013 - Quantity cannot be more than the available stock", async () => {
    const cartPage = new CartPage(browser.driver);
    const stock = await cartPage.getStock(PRODUCTS.keyboard.name);
    assert.ok(stock > 0, "product should have stock for this test");
    await cartPage.addProductByName(PRODUCTS.keyboard.name);
    await cartPage.open();
    const [row] = await cartPage.getCartRows();
    await cartPage.updateQuantity(row, stock + 1);
    const [updated] = await cartPage.getCartRows();
    const quantity = Number(await cartPage.getQuantity(updated));
    assert.ok(quantity <= stock, `stock is ${stock}, but cart accepted quantity ${quantity}`);
  });
});

import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { LoginPage } from "../pages/LoginPage.js";
import { CartPage } from "../pages/CartPage.js";
import { CheckoutPage } from "../pages/CheckoutPage.js";
import { AccessPage } from "../pages/AccessPage.js";
import { OrderHistoryPage } from "../pages/OrderHistoryPage.js";
import { useBrowser } from "../utils/testKit.js";
import { checkoutCases } from "../data/cartCases.js";
import { ACCOUNTS, PRODUCTS, money, toMoney } from "../data/accounts.js";
import { SHIPPING_FEE } from "../utils/config.js";

describe("Checkout Tests (data-driven)", () => {
  const browser = useBrowser();

  for (const c of checkoutCases) {
    test(`${c.id} - Complete checkout: ${c.title}`, async () => {
      await new LoginPage(browser.driver).loginAs(ACCOUNTS.charlie);

      const cartPage = new CartPage(browser.driver);
      await cartPage.addProductByName(c.product.name);
      await cartPage.open();
      if (c.quantity > 1) {
        const [row] = await cartPage.getCartRows();
        await cartPage.updateQuantity(row, c.quantity);
      }

      const expectedTotal = money(c.product.price * c.quantity + SHIPPING_FEE);
      const checkoutPage = new CheckoutPage(browser.driver);
      await checkoutPage.open();
      assert.equal(toMoney(await checkoutPage.getCheckoutTotal()), expectedTotal, "checkout total");
      await checkoutPage.placeOrder();
      assert.equal(await checkoutPage.getOrderStatus(), "Placed");
      assert.equal(toMoney(await checkoutPage.getOrderTotal()), expectedTotal, "order total");
    });
  }

  test("TC-CHK-003 - New order has the same products and quantity as the cart", async () => {
    await new LoginPage(browser.driver).loginAs(ACCOUNTS.charlie);
    const cartPage = new CartPage(browser.driver);
    await cartPage.addProductByName(PRODUCTS.mouse.name);
    await cartPage.addProductByName(PRODUCTS.keyboard.name);
    await cartPage.open();
    await cartPage.updateQuantity(await cartPage.getRowByProductName(PRODUCTS.mouse.name), 2);
    const expected = [
      { name: PRODUCTS.mouse.name, quantity: 2 },
      { name: PRODUCTS.keyboard.name, quantity: 1 }
    ];

    const checkoutPage = new CheckoutPage(browser.driver);
    await checkoutPage.open();
    await checkoutPage.placeOrder();
    const orderHistoryPage = new OrderHistoryPage(browser.driver);
    await orderHistoryPage.open();
    await orderHistoryPage.openOrderDetail(await orderHistoryPage.getLatestOrder());
    const items = await orderHistoryPage.getOrderItemsFromDetail();

    assert.equal(items.length, expected.length, "number of products in the order");
    for (const e of expected) {
      const item = items.find((i) => i.name.includes(e.name));
      assert.ok(item, `"${e.name}" should be in the order`);
      assert.equal(item.quantity, e.quantity, `quantity of ${e.name}`);
    }
  });

  test("TC-CHK-004 - Shipping fee is added on checkout and order total is the same", async () => {
    await new LoginPage(browser.driver).loginAs(ACCOUNTS.charlie);
    const cartPage = new CartPage(browser.driver);
    await cartPage.addProductByName(PRODUCTS.hub.name);
    await cartPage.open();
    const cartSubtotal = toMoney(await cartPage.getSubtotal());
    const checkoutPage = new CheckoutPage(browser.driver);
    await checkoutPage.open();
    assert.equal(toMoney(await checkoutPage.getCheckoutSubtotal()), cartSubtotal, "checkout subtotal");
    assert.equal(toMoney(await checkoutPage.getCheckoutShipping()), SHIPPING_FEE, "shipping fee");
    const expectedTotal = money(cartSubtotal + SHIPPING_FEE);
    assert.equal(toMoney(await checkoutPage.getCheckoutTotal()), expectedTotal, "checkout total");
    await checkoutPage.placeOrder();
    assert.equal(toMoney(await checkoutPage.getOrderTotal()), expectedTotal, "order total");
  });

  test("TC-CHK-005 - Checkout total is cart total plus shipping fee", async () => {
    await new LoginPage(browser.driver).loginAs(ACCOUNTS.charlie);
    const cartPage = new CartPage(browser.driver);
    await cartPage.addProductByName(PRODUCTS.mouse.name);
    await cartPage.open();
    const cartTotal = toMoney(await cartPage.getLiveTotal());
    const checkoutPage = new CheckoutPage(browser.driver);
    await checkoutPage.open();
    assert.equal(toMoney(await checkoutPage.getCheckoutShipping()), SHIPPING_FEE, "shipping fee");
    assert.equal(toMoney(await checkoutPage.getCheckoutTotal()), money(cartTotal + SHIPPING_FEE), "checkout total");
  });

  test("TC-CHK-002 - Checkout with an empty cart is redirected to the cart", async () => {
    await new LoginPage(browser.driver).loginAs(ACCOUNTS.charlie);
    assert.equal(await new AccessPage(browser.driver).visit("/checkout"), "redirected-to-cart");
  });

  test("TC-PROD-003 - Stock is reduced after checkout", async () => {
    await new LoginPage(browser.driver).loginAs(ACCOUNTS.charlie);
    const cartPage = new CartPage(browser.driver);
    const before = await cartPage.getStock(PRODUCTS.hub.name);
    await cartPage.addProductByName(PRODUCTS.hub.name);
    const checkoutPage = new CheckoutPage(browser.driver);
    await checkoutPage.open();
    await checkoutPage.placeOrder();
    const after = await cartPage.getStock(PRODUCTS.hub.name);
    assert.equal(after, before - 1, `stock before order was ${before}, after order ${after}`);
  });
});

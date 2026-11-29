import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { LoginPage } from "../pages/LoginPage.js";
import { CartPage } from "../pages/CartPage.js";
import { CheckoutPage } from "../pages/CheckoutPage.js";
import { OrderHistoryPage } from "../pages/OrderHistoryPage.js";
import { useBrowser } from "../utils/testKit.js";
import { ACCOUNTS } from "../data/accounts.js";

describe("Order History Tests", () => {
  const browser = useBrowser();

  test("TC-ORD-001 - Newly created order appears in history with matching status and total", async () => {
    await new LoginPage(browser.driver).loginAs(ACCOUNTS.charlie);
    const cartPage = new CartPage(browser.driver);
    await cartPage.addFirstAvailableProduct();
    const checkoutPage = new CheckoutPage(browser.driver);
    await checkoutPage.open();
    const checkoutTotal = await checkoutPage.getCheckoutTotal();
    await checkoutPage.placeOrder();
    const orderHistoryPage = new OrderHistoryPage(browser.driver);
    await orderHistoryPage.open();
    const rows = await orderHistoryPage.getOrderRows();
    assert.ok(rows.length > 0, "Order history should contain at least one order");
    const latestOrder = await orderHistoryPage.getLatestOrder();
    const historyStatus = await orderHistoryPage.getOrderStatusFromHistory(latestOrder);
    const historyTotal = await orderHistoryPage.getOrderTotalFromHistory(latestOrder);
    assert.equal(historyStatus, "Placed");
    assert.equal(historyTotal, checkoutTotal);
    await orderHistoryPage.openOrderDetail(latestOrder);
    assert.equal(await orderHistoryPage.getOrderStatusFromDetail(), historyStatus);
    assert.equal(await orderHistoryPage.getOrderTotalFromDetail(), historyTotal);
  });

  test("TC-ORD-003 - Order ID, date, status and total in history are correct", async () => {
    await new LoginPage(browser.driver).loginAs(ACCOUNTS.charlie);
    await new CartPage(browser.driver).addFirstAvailableProduct();
    const checkoutPage = new CheckoutPage(browser.driver);
    await checkoutPage.open();
    const checkoutTotal = await checkoutPage.getCheckoutTotal();
    await checkoutPage.placeOrder();
    const orderId = new URL(await browser.driver.getCurrentUrl()).pathname.split("/").pop();

    const orderHistoryPage = new OrderHistoryPage(browser.driver);
    await orderHistoryPage.open();
    const latestOrder = await orderHistoryPage.getLatestOrder();
    assert.equal(await orderHistoryPage.getOrderIdFromHistory(latestOrder), `#${orderId}`, "order ID");
    const date = await orderHistoryPage.getOrderDateFromHistory(latestOrder);
    const minutesAgo = (Date.now() - new Date(date.replace(" ", "T") + "Z").getTime()) / 60000;
    assert.ok(minutesAgo >= -1 && minutesAgo < 5, `order date should be now, got "${date}"`);
    assert.equal(await orderHistoryPage.getOrderStatusFromHistory(latestOrder), "Placed", "status");
    assert.equal(await orderHistoryPage.getOrderTotalFromHistory(latestOrder), checkoutTotal, "total");
  });
});

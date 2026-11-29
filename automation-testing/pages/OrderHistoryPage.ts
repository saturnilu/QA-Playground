import { By, until, WebDriver, WebElement } from "selenium-webdriver";
import { BASE_URL, WAIT_MS } from "../utils/config.js";
import {
  recordingPageLoad,
  recordingInteraction,
  recordingResult,
  recordingHighlight
} from "../utils/recording.js";

export class OrderHistoryPage {
  constructor(private driver: WebDriver) {}

  private ordersTable = By.css('[data-testid="orders-table"]');
  private orderRows = By.css('[data-testid="order-row"]');
  private orderViewLink = By.css('[data-testid="order-view-link"]');
  private orderStatus = By.css('[data-testid="order-status"]');
  private orderTotal = By.css('[data-testid="order-total"]');
  private orderItemRows = By.css('[data-testid="order-items-table"] tbody tr');

  async open() {
    await this.driver.get(`${BASE_URL}/orders`);
    await this.driver.wait(until.elementLocated(this.ordersTable), WAIT_MS);
    await recordingPageLoad();
  }

  async getOrderRows() {
    return await this.driver.findElements(this.orderRows);
  }

  async getLatestOrder(): Promise<WebElement> {
    const rows = await this.getOrderRows();
    if (rows.length === 0) {
      throw new Error("No orders found in order history");
    }
    await recordingHighlight(this.driver, rows[0], 2);
    return rows[0];
  }

  async getOrderIdFromHistory(row: WebElement) {
    const cells = await row.findElements(By.css("td"));
    return await cells[0].getText();
  }

  async getOrderDateFromHistory(row: WebElement) {
    const cells = await row.findElements(By.css("td"));
    return await cells[1].getText();
  }

  async getOrderStatusFromHistory(row: WebElement) {
    const cells = await row.findElements(By.css("td"));
    return await cells[2].getText();
  }

  async getOrderTotalFromHistory(row: WebElement) {
    const cells = await row.findElements(By.css("td"));
    return await cells[3].getText();
  }

  async openOrderDetail(row: WebElement) {
    const link = await row.findElement(this.orderViewLink);
    await recordingInteraction();
    await link.click();
    await this.driver.wait(until.elementLocated(this.orderStatus), WAIT_MS);
    await recordingResult();
  }

  async getOrderStatusFromDetail() {
    return await this.driver.findElement(this.orderStatus).getText();
  }

  async getOrderTotalFromDetail() {
    return await this.driver.findElement(this.orderTotal).getText();
  }

  async getOrderItemsFromDetail(): Promise<{ name: string; quantity: number }[]> {
    const rows = await this.driver.findElements(this.orderItemRows);
    const items: { name: string; quantity: number }[] = [];
    for (const row of rows) {
      const cells = await row.findElements(By.css("td"));
      items.push({ name: (await cells[0].getText()).trim(), quantity: Number(await cells[1].getText()) });
    }
    if (rows.length > 0) await recordingHighlight(this.driver, rows[0], 2);
    return items;
  }
}

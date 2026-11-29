import { By, until, WebDriver } from "selenium-webdriver";
import { BASE_URL, WAIT_MS } from "../utils/config.js";
import {
  recordingPageLoad,
  recordingInteraction,
  recordingResult,
  recordingHighlight
} from "../utils/recording.js";

export class CheckoutPage {
  constructor(private driver: WebDriver) {}

  private checkoutSummary = By.css('[data-testid="checkout-summary"]');
  private checkoutSubtotal = By.css('[data-testid="checkout-subtotal"]');
  private checkoutShipping = By.css('[data-testid="checkout-shipping"]');
  private checkoutTotal = By.css('[data-testid="checkout-total"]');
  private placeOrderButton = By.css('[data-testid="place-order-btn"]');
  private orderStatus = By.css('[data-testid="order-status"]');
  private orderTotal = By.css('[data-testid="order-total"]');

  async open() {
    await this.driver.get(`${BASE_URL}/checkout`);
    await this.driver.wait(until.elementLocated(this.checkoutSummary), WAIT_MS);
    await recordingPageLoad();
  }

  async getCheckoutSubtotal() {
    const element = await this.driver.findElement(this.checkoutSubtotal);
    await recordingHighlight(this.driver, element);
    return await element.getText();
  }

  async getCheckoutShipping() {
    const element = await this.driver.findElement(this.checkoutShipping);
    await recordingHighlight(this.driver, element);
    return await element.getText();
  }

  async getCheckoutTotal() {
    const element = await this.driver.findElement(this.checkoutTotal);
    await recordingHighlight(this.driver, element);
    return await element.getText();
  }

  async placeOrder() {
    await recordingInteraction();
    await this.driver.findElement(this.placeOrderButton).click();
    await this.driver.wait(until.elementLocated(this.orderStatus), WAIT_MS);
    await recordingResult();
  }

  async getOrderStatus() {
    const element = await this.driver.findElement(this.orderStatus);
    await recordingHighlight(this.driver, element, 1);
    return await element.getText();
  }

  async getOrderTotal() {
    const element = await this.driver.findElement(this.orderTotal);
    await recordingHighlight(this.driver, element, 1);
    return await element.getText();
  }
}

import { By, until, WebDriver, WebElement } from "selenium-webdriver";
import { BASE_URL, WAIT_MS } from "../utils/config.js";
import {
  recordingPageLoad,
  recordingInteraction,
  recordingResult,
  recordingType,
  recordingHighlight
} from "../utils/recording.js";
import { waitUntilGone } from "../utils/wait.js";

export class CartPage {
  constructor(private driver: WebDriver) {}

  private productCards = By.css('[data-testid="product-card"]');
  private addToCartButtons = By.css('[data-testid="add-to-cart-btn"]');
  private cartRows = By.css('[data-testid="cart-row"]');
  private quantityInput = By.css('[data-testid="cart-qty-input"]');
  private lineTotal = By.css('[data-testid="cart-line-total"]');
  private subtotal = By.css('[data-testid="cart-subtotal"]');
  private liveTotal = By.css('[data-testid="cart-live-total"]');
  private removeButton = By.css('[data-testid="cart-remove-btn"]');
  private emptyCart = By.css('[data-testid="cart-empty"]');
  private cartCount = By.css('[data-testid="cart-count"]');

  private async openCatalog() {
    await this.driver.get(`${BASE_URL}/products`);
    await this.driver.wait(until.elementLocated(this.productCards), WAIT_MS);
    await recordingPageLoad();
  }

  private async clickAddToCart(card: WebElement) {
    const button = await card.findElement(this.addToCartButtons);
    const before = Number(await (await this.driver.findElement(this.cartCount)).getText());
    await recordingHighlight(this.driver, button, 1);
    await button.click();
    await this.driver.wait(async () => {
      try {
        const now = Number(await (await this.driver.findElement(this.cartCount)).getText());
        return now > before;
      } catch {
        return false; 
      }
    }, WAIT_MS, "Cart badge did not increase after clicking Add to Cart");
    await recordingResult();
  }

  async addFirstAvailableProduct() {
    await this.openCatalog();
    const cards = await this.driver.findElements(this.productCards);
    for (const card of cards) {
      const button = await card.findElement(this.addToCartButtons);
      if (await button.isEnabled()) {
        const productName = await card.getAttribute("data-product-name");
        await this.clickAddToCart(card);
        return productName;
      }
    }
    throw new Error("No available product found");
  }

  async addProductByName(name: string) {
    await this.openCatalog();
    const card = await this.findCardByName(name);
    await this.clickAddToCart(card);
  }

  async findCardByName(name: string): Promise<WebElement> {
    const cards = await this.driver.findElements(this.productCards);
    for (const card of cards) {
      if ((await card.getAttribute("data-product-name")) === name) return card;
    }
    throw new Error(`Product "${name}" is not listed in the catalog`);
  }

  async getStock(name: string): Promise<number> {
    await this.openCatalog();
    const card = await this.findCardByName(name);
    const stock = await card.findElement(By.css(".product-stock"));
    await recordingHighlight(this.driver, stock, 1);
    const text = (await stock.getText()).trim();
    return /out of stock/i.test(text) ? 0 : Number(text.replace(/[^0-9]/g, ""));
  }

  async getRowByProductName(name: string): Promise<WebElement> {
    for (const row of await this.getCartRows()) {
      if ((await this.getRowProductName(row)).includes(name)) return row;
    }
    throw new Error(`Product "${name}" is not in the cart`);
  }

  async getRowProductName(row: WebElement): Promise<string> {
    const firstCell = await row.findElement(By.css("td"));
    return (await firstCell.getText()).trim();
  }

  async isAddToCartEnabled(name: string): Promise<boolean> {
    await this.openCatalog();
    const card = await this.findCardByName(name);
    const button = await card.findElement(this.addToCartButtons);
    await recordingHighlight(this.driver, button, 2);
    return await button.isEnabled();
  }

  async open() {
    await this.driver.get(`${BASE_URL}/cart`);
    await this.driver.wait(
      async () => {
        const rows = await this.getCartRows();
        const empty = await this.driver.findElements(this.emptyCart);
        return rows.length > 0 || empty.length > 0;
      },
      WAIT_MS,
      "Cart page did not finish loading"
    );
    await recordingPageLoad();
  }

  async getCartRows() {
    return await this.driver.findElements(this.cartRows);
  }

  async getQuantity(row: WebElement) {
    const input = await row.findElement(this.quantityInput);
    return await input.getAttribute("value");
  }

  async updateQuantity(row: WebElement, quantity: number) {
    const input = await row.findElement(this.quantityInput);
    await recordingInteraction();
    await input.clear();
    await recordingType(input, String(quantity));
    await recordingInteraction();
    const updateButton = await row.findElement(By.css('button[type="submit"]'));
    await updateButton.click();
    await waitUntilGone(this.driver, row);
    await this.driver.wait(until.elementLocated(this.cartRows), WAIT_MS);
    await recordingResult();
  }

  async getLineTotal(row: WebElement) {
    const element = await row.findElement(this.lineTotal);
    await recordingHighlight(this.driver, element);
    return await element.getText();
  }

  async getSubtotal() {
    const element = await this.driver.findElement(this.subtotal);
    await recordingHighlight(this.driver, element);
    return await element.getText();
  }

  async getLiveTotal() {
    const element = await this.driver.findElement(this.liveTotal);
    await recordingHighlight(this.driver, element);
    return await element.getText();
  }

  async removeFirstProduct() {
    const rows = await this.getCartRows();
    if (rows.length === 0) {
      throw new Error("Cart has no products to remove");
    }
    const button = await rows[0].findElement(this.removeButton);
    await recordingHighlight(this.driver, button, 1.5);
    await button.click();
    await this.driver.wait(
      async () => {
        const updatedRows = await this.getCartRows();
        return updatedRows.length === 0;
      },
      WAIT_MS
    );
    await recordingResult();
  }

  async isCartEmpty() {
    const rows = await this.getCartRows();
    return rows.length === 0;
  }
}

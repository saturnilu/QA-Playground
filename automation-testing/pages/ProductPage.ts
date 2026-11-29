import { By, until, WebDriver } from "selenium-webdriver";
import { BASE_URL, WAIT_MS } from "../utils/config.js";
import { recordingPageLoad, recordingInteraction, recordingResult } from "../utils/recording.js";

export type SortOrder = "price_asc" | "price_desc" | "name_asc" | "name_desc";

const SORT_LABEL: Record<SortOrder, string> = {
  price_asc: "Price: Low to High",
  price_desc: "Price: High to Low",
  name_asc: "Name: A to Z",
  name_desc: "Name: Z to A"
};

export class ProductPage {
  constructor(private driver: WebDriver) {}
  private productCards = By.css('[data-testid="product-card"]');
  private productPrices = By.css('[data-testid="product-price"]');
  private productCategories = By.css('[data-testid="product-category"]');
  private sortDropdown = By.css('[data-testid="sort-select"]');
  private categoryDropdown = By.css('[data-testid="category-select"]');

  async open() {
    await this.driver.get(`${BASE_URL}/products`);
    await this.driver.wait(until.elementLocated(this.productCards), WAIT_MS);
    await recordingPageLoad();
  }

  async getProductCount() {
    const products = await this.driver.findElements(this.productCards);
    return products.length;
  }

  async filterByCategory(category: string) {
    if (category === "") return;
    await recordingInteraction();
    const dropdown = await this.driver.findElement(this.categoryDropdown);
    await dropdown.sendKeys(category);
    await this.driver.wait(until.urlContains("category="), WAIT_MS);
    await this.driver.wait(until.elementLocated(this.productCards), WAIT_MS);
    await recordingResult();
  }

  async sortBy(sortOrder: SortOrder) {
    await recordingInteraction();
    const dropdown = await this.driver.findElement(this.sortDropdown);
    await dropdown.sendKeys(SORT_LABEL[sortOrder]);
    await this.driver.wait(until.urlContains(`sort=${sortOrder}`), WAIT_MS);
    await this.driver.wait(until.elementLocated(this.productCards), WAIT_MS);
    await recordingResult();
  }

  async getProductPrices(): Promise<number[]> {
    const elements = await this.driver.findElements(this.productPrices);
    const prices: number[] = [];

    for (const element of elements) {
      const text = await element.getText();
      prices.push(Number(text.replace("$", "").trim()));
    }
    return prices;
  }

  async getProductNames(): Promise<string[]> {
    const cards = await this.driver.findElements(this.productCards);
    const names: string[] = [];
    for (const card of cards) {
      names.push((await card.getAttribute("data-product-name")) ?? "");
    }
    return names;
  }

  async getProductCategories(): Promise<string[]> {
    const elements = await this.driver.findElements(this.productCategories);
    const categories: string[] = [];
    for (const element of elements) {
      categories.push((await element.getText()).trim());
    }
    return categories;
  }
}

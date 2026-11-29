import { By, until, WebDriver } from "selenium-webdriver";
import { BASE_URL, WAIT_MS } from "../utils/config.js";
import { recordingPageLoad, recordingResult, recordingType } from "../utils/recording.js";

export class SearchPage {
  constructor(private driver: WebDriver) {}
  private searchInput = By.css('[data-testid="live-search-input"]');
  private productCards = By.css('[data-testid="product-card"]');

  async open() {
    await this.driver.get(`${BASE_URL}/products`);
    await this.driver.wait(until.elementLocated(this.searchInput), WAIT_MS);
    await this.driver.wait(until.elementLocated(this.productCards), WAIT_MS);
    await recordingPageLoad();
  }

  async searchProduct(keyword: string) {
    const input = await this.driver.findElement(this.searchInput);
    await input.clear();
    await recordingType(input, keyword);
    await recordingResult(); 
  }

  async getVisibleProductNames(): Promise<string[]> {
    const cards = await this.driver.findElements(this.productCards);
    const productNames: string[] = [];

    for (const card of cards) {
      if (await card.isDisplayed()) {
        const name = await card.getAttribute("data-product-name");
        if (name) {
          productNames.push(name);
        }
      }
    }
    return productNames;
  }
}

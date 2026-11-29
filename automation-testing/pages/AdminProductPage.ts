import { By, until, WebDriver, WebElement } from "selenium-webdriver";
import { BASE_URL, WAIT_MS } from "../utils/config.js";
import {
  recordingPageLoad,
  recordingInteraction,
  recordingResult,
  recordingType,
  recordingHighlight
} from "../utils/recording.js";
import { isStaleError, waitUntilGone } from "../utils/wait.js";

export interface ProductInput {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  emoji: string;
}

export type EditableField = "name" | "price" | "stock";

export class AdminProductPage {
  constructor(private driver: WebDriver) {}

  private productRows = By.css('[data-testid="admin-product-row"]');
  private addProductButton = By.css('[data-testid="open-add-product-modal"]');
  private skuInput = By.css('[data-testid="pf-sku"]');
  private nameInput = By.css('[data-testid="pf-name"]');
  private categoryInput = By.css('[data-testid="pf-category"]');
  private priceInput = By.css('[data-testid="pf-price"]');
  private stockInput = By.css('[data-testid="pf-stock"]');
  private descriptionInput = By.css('[data-testid="pf-description"]');
  private emojiInput = By.css('[data-testid="pf-emoji"]');
  private saveButton = By.css('[data-testid="save-product-btn"]');
  private deleteButton = By.css('[data-testid="delete-product-btn"]');
  private confirmDeleteButton = By.css('[data-testid="confirm-delete-btn"]');

  private fieldLocator: Record<EditableField, By> = {
    name: this.nameInput,
    price: this.priceInput,
    stock: this.stockInput
  };

  async open() {
    await this.driver.get(`${BASE_URL}/admin/products`);
    await this.driver.wait(until.elementLocated(this.productRows), WAIT_MS);
    await recordingPageLoad();
  }

  async getProductRows() {
    return await this.driver.findElements(this.productRows);
  }

  async findProductBySku(sku: string): Promise<WebElement | undefined> {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const rows = await this.getProductRows();
        for (const row of rows) {
          const text = await row.getText();
          if (text.includes(sku)) {
            return row;
          }
        }
        return undefined;
      } catch (error) {
        if (!isStaleError(error)) throw error;
      }
    }
    return undefined;
  }

  async getRowValues(row: WebElement) {
    const cells = await row.findElements(By.css("td"));
    return {
      sku: await cells[1].getText(),
      name: await cells[2].getText(),
      category: await cells[3].getText(),
      price: await cells[4].getText(),
      stock: await cells[5].getText()
    };
  }

  async submitNewProduct(product: ProductInput) {
    await recordingInteraction();
    await this.driver.findElement(this.addProductButton).click();
    await this.driver.wait(
      until.elementIsVisible(
        await this.driver.findElement(By.css('[data-testid="product-modal"]'))
      ),
      WAIT_MS
    );
    await recordingType(await this.driver.findElement(this.skuInput), product.sku, 50);
    await recordingType(await this.driver.findElement(this.nameInput), product.name, 50);
    await recordingType(await this.driver.findElement(this.categoryInput), product.category, 50);
    await recordingType(await this.driver.findElement(this.priceInput), String(product.price), 50);
    await recordingType(await this.driver.findElement(this.stockInput), String(product.stock), 50);
    await recordingType(await this.driver.findElement(this.descriptionInput), product.description, 30);
    await recordingType(await this.driver.findElement(this.emojiInput), product.emoji, 50);
    await recordingInteraction();
    const save = await this.driver.findElement(this.saveButton);
    await save.click();
    await waitUntilGone(this.driver, save, "Page did not change after clicking Save");
  }

  async deleteBySku(sku: string) {
    await this.open();
    const row = await this.findProductBySku(sku);
    if (row) await this.deleteProduct(row);
  }

  async addProduct(product: ProductInput) {
    await this.submitNewProduct(product);

    await this.driver.wait(
      async () => {
        const createdProduct = await this.findProductBySku(product.sku);
        return createdProduct !== undefined;
      },
      WAIT_MS,
      "Product was not found in the admin table after saving"
    );
    await recordingResult();
  }

  async getPageText(): Promise<string> {
    return await this.driver.findElement(By.css("body")).getText();
  }

  async editProductField(row: WebElement, sku: string, field: EditableField, value: string) {
    await recordingHighlight(this.driver, row, 1.5);
    await row.findElement(By.css('[data-testid="edit-product-btn"]')).click();
    const input = await this.driver.wait(until.elementLocated(this.fieldLocator[field]), WAIT_MS);
    await this.driver.wait(until.elementIsVisible(input), WAIT_MS);
    await recordingInteraction();
    await input.clear();
    await recordingType(input, value, 60);
    await recordingInteraction();
    await this.driver.findElement(this.saveButton).click();
    await waitUntilGone(this.driver, row);
    await this.driver.wait(async () => {
      const updatedProduct = await this.findProductBySku(sku);
      return updatedProduct !== undefined;
    }, WAIT_MS, `Product with SKU ${sku} was not found after editing`);
    await recordingResult();
  }

  async deleteProduct(row: WebElement) {
    await recordingHighlight(this.driver, row, 1.5);
    await row.findElement(this.deleteButton).click();
    await this.driver.wait(
      until.elementIsVisible(
        await this.driver.findElement(By.css('[data-testid="delete-modal-overlay"]'))
      ),
      WAIT_MS
    );
    await recordingInteraction();
    await this.driver.findElement(this.confirmDeleteButton).click();
    await waitUntilGone(this.driver, row);
    await this.driver.wait(until.elementLocated(this.productRows), WAIT_MS);
    await recordingResult();
  }
}

import { By, WebDriver, until } from "selenium-webdriver";
import { BASE_URL, WAIT_MS } from "../utils/config.js";
import {
  recordingPageLoad,
  recordingInteraction,
  recordingType,
  recordingHighlight
} from "../utils/recording.js";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export class RegisterPage {
  constructor(private driver: WebDriver) {}
  private nameInput = By.css('[data-testid="register-name"]');
  private emailInput = By.css('[data-testid="register-email"]');
  private passwordInput = By.css('[data-testid="register-password"]');
  private confirmInput = By.css('[data-testid="register-confirm-password"]');
  private submitButton = By.css('[data-testid="register-submit"]');
  private serverError = By.css('[data-testid="register-error"]');
  private emailError = By.css('[data-testid="register-email-error"]');
  private confirmError = By.css('[data-testid="register-confirm-error"]');
  private profileLink = By.css('[data-testid="nav-profile"]');

  async open() {
    await this.driver.get(`${BASE_URL}/register`);
    await this.driver.wait(until.elementLocated(this.nameInput), WAIT_MS);
    await recordingPageLoad();
  }

  async register(data: RegisterInput) {
    await recordingType(await this.driver.findElement(this.nameInput), data.name);
    await recordingType(await this.driver.findElement(this.emailInput), data.email);
    await recordingType(await this.driver.findElement(this.passwordInput), data.password);
    await recordingType(await this.driver.findElement(this.confirmInput), data.confirmPassword);
    await recordingInteraction();
    await this.driver.findElement(this.submitButton).click();
  }

  async isRegistered(timeoutMs: number = 3000): Promise<boolean> {
    if (timeoutMs <= 0) {
      return (await this.driver.findElements(this.profileLink)).length > 0;
    }
    try {
      await this.driver.wait(until.elementLocated(this.profileLink), timeoutMs);
      return true;
    } catch {
      return false;
    }
  }

  async getAnyFormError(timeoutMs: number = 3000): Promise<string> {
    let text = "";
    try {
      await this.driver.wait(async () => {
        try {
          for (const locator of [this.serverError, this.emailError, this.confirmError]) {
            const found = await this.driver.findElements(locator);
            if (found.length > 0) {
              const t = (await found[0].getText()).trim();
              if (t) {
                text = t;
                return true;
              }
            }
          }
        } catch {
        }
        return false;
      }, timeoutMs);
      if (text) {
        const shown = await this.driver.findElements(By.xpath(`//*[normalize-space(text())="${text}"]`));
        if (shown.length > 0) await recordingHighlight(this.driver, shown[0]);
      }
    } catch {
      return "";
    }
    return text;
  }
}

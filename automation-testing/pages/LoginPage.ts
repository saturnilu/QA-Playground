import { By, WebDriver, until } from "selenium-webdriver";
import { BASE_URL, WAIT_MS } from "../utils/config.js";
import {
  recordingPageLoad,
  recordingInteraction,
  recordingResult,
  recordingType,
  recordingHighlight
} from "../utils/recording.js";

export class LoginPage {
  constructor(private driver: WebDriver) {}
  private emailInput = By.css('[data-testid="login-email"]');
  private passwordInput = By.css('[data-testid="login-password"]');
  private loginButton = By.css('[data-testid="login-submit"]');
  private loginError = By.css('[data-testid="login-error"]');
  private emailError = By.css('[data-testid="login-email-error"]');
  private profileLink = By.css('[data-testid="nav-profile"]');
  private logoutButton = By.css('[data-testid="logout-btn"]');

  async open() {
    await this.driver.get(`${BASE_URL}/login`);
    await this.driver.wait(until.elementLocated(this.emailInput), WAIT_MS);
    await recordingPageLoad();
  }

  async login(email: string, password: string) {
    await this.driver.wait(until.elementLocated(this.emailInput), WAIT_MS);
    await recordingType(await this.driver.findElement(this.emailInput), email);
    await recordingType(await this.driver.findElement(this.passwordInput), password);
    await recordingInteraction();
    await this.driver.findElement(this.loginButton).click();
  }

  async loginAs(account: { email: string; password: string }) {
    await this.open();
    await this.login(account.email, account.password);
    if (!(await this.isLoggedIn())) {
      throw new Error(`Precondition failed: could not log in as ${account.email}`);
    }
  }

  async isLoggedInNow() {
    return (await this.driver.findElements(this.profileLink)).length > 0;
  }

  async isLoggedIn() {
    try {
      const profile = await this.driver.wait(until.elementLocated(this.profileLink), WAIT_MS);
      await recordingHighlight(this.driver, profile);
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
          for (const locator of [this.loginError, this.emailError]) {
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
    } catch {
      return "";
    }
    const shown = await this.driver.findElements(this.loginError);
    if (shown.length > 0) await recordingHighlight(this.driver, shown[0]);
    return text;
  }

  async logout() {
    await recordingInteraction();
    await this.driver.findElement(this.logoutButton).click();
    await this.driver.wait(until.elementLocated(By.css('[data-testid="nav-login"]')), WAIT_MS);
    await recordingResult();
  }
}

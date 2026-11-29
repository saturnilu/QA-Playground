import { By, until, WebDriver } from "selenium-webdriver";
import { BASE_URL, WAIT_MS } from "../utils/config.js";
import { recordingPageLoad, recordingHighlight } from "../utils/recording.js";

export class ProfilePage {
  constructor(private driver: WebDriver) {}
  private role = By.css('[data-testid="profile-role"]');

  async open() {
    await this.driver.get(`${BASE_URL}/profile`);
    await this.driver.wait(until.elementLocated(this.role), WAIT_MS);
    await recordingPageLoad();
  }

  async getRole(): Promise<string> {
    const element = await this.driver.findElement(this.role);
    await recordingHighlight(this.driver, element, 2);
    return (await element.getText()).trim().toLowerCase();
  }
}

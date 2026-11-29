import { By, WebDriver } from "selenium-webdriver";
import { BASE_URL } from "../utils/config.js";
import { recordingInteraction } from "../utils/recording.js";

export type AccessOutcome = "allowed" | "redirected-to-login" | "redirected-to-cart" | "forbidden";

export class AccessPage {
  constructor(private driver: WebDriver) {}

  async visit(path: string): Promise<AccessOutcome> {
    await this.driver.get(`${BASE_URL}${path}`);
    await recordingInteraction();

    const url = new URL(await this.driver.getCurrentUrl());
    if (url.pathname === "/login") return "redirected-to-login";
    if (url.pathname === "/cart" && path !== "/cart") return "redirected-to-cart";

    const headings = await this.driver.findElements(By.css("h1"));
    if (headings.length > 0 && (await headings[0].getText()).includes("403")) return "forbidden";

    return "allowed";
  }
}

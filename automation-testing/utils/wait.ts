import { WebDriver, WebElement } from "selenium-webdriver";
import { WAIT_MS } from "./config.js";

export function isStaleError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "StaleElementReferenceError" || /does not belong to the document/.test(error.message))
  );
}

export async function waitUntilGone(driver: WebDriver, element: WebElement, message?: string): Promise<void> {
  await driver.wait(
    async () => {
      try {
        await element.getTagName();
        return false;
      } catch (error) {
        if (isStaleError(error)) return true;
        throw error;
      }
    },
    WAIT_MS,
    message
  );
}

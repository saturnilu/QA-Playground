import { before, beforeEach, afterEach, after, test } from "node:test";
import { WebDriver } from "selenium-webdriver";
import { createDriver } from "./driver.js";
import { recordingResult } from "./recording.js";

export function useBrowser() {
  const ctx = { driver: undefined as unknown as WebDriver };

  before(async () => {
    ctx.driver = await createDriver();
  });

  beforeEach(async () => {
    await ctx.driver.manage().deleteAllCookies();
  });

  afterEach(async () => {
    await recordingResult();
  });

  after(async () => {
    await ctx.driver.quit();
  });

  return ctx;
}

export { test };
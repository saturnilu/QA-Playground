import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { Builder, Browser, By, until, WebDriver, WebElement } from "selenium-webdriver";

const BASE_URL = process.env.BASE_URL ?? "https://qa-playground-automation-testing.onrender.com";
const EMAIL = "charlie@qaplayground.test";
const PASSWORD = "Customer123!";
const EXPECTED_NAME = "Charlie Customer";
const WAIT_MS = 60000;
const pause = (seconds: number) => new Promise<void>((r) => setTimeout(r, seconds * 1000));

async function highlight(driver: WebDriver, element: WebElement): Promise<void> {
  await driver.executeScript(
    `arguments[0].scrollIntoView({ block: "center" });
     arguments[0].style.outline = "3px solid #ff3b30";
     arguments[0].style.outlineOffset = "2px";`,
    element
  );
  await pause(1);
}

async function typeSlowly(element: WebElement, text: string): Promise<void> {
  for (const char of text) {
    await element.sendKeys(char);
    await pause(0.07);
  }
  await pause(0.5);
}

test("Login with valid credentials logs the user in", async () => {
  const driver: WebDriver = await new Builder().forBrowser(Browser.CHROME).build();

  try {
    await driver.manage().window().maximize();
    console.log("Step 1: open the login page");
    await driver.get(`${BASE_URL}/login`);
    await driver.wait(until.elementLocated(By.css('[data-testid="login-form"]')), WAIT_MS);
    await pause(2);

    console.log("Step 2: type email and password");
    const emailInput = await driver.findElement(By.css('[data-testid="login-email"]'));
    await highlight(driver, emailInput);
    await typeSlowly(emailInput, EMAIL);
    const passwordInput = await driver.findElement(By.css('[data-testid="login-password"]'));
    await highlight(driver, passwordInput);
    await typeSlowly(passwordInput, PASSWORD);

    console.log("Step 3: click Login");
    const loginButton = await driver.findElement(By.css('[data-testid="login-submit"]'));
    await highlight(driver, loginButton);
    await loginButton.click();

    console.log("Step 4: verify the user is logged in");
    const logoutButton = await driver.wait(
      until.elementLocated(By.css('[data-testid="logout-btn"]')),
      WAIT_MS
    );
    await pause(1.5);
    assert.equal(await logoutButton.isDisplayed(), true, "Logout button should be visible");

    const currentUrl = await driver.getCurrentUrl();
    assert.ok(!currentUrl.includes("/login"), `should leave the login page, but URL is ${currentUrl}`);

    const nameLink = await driver.findElement(By.css('[data-testid="nav-profile"]'));
    await highlight(driver, nameLink);
    await highlight(driver, logoutButton);
    const userName = await nameLink.getText();
    assert.equal(userName.trim(), EXPECTED_NAME);

    console.log(`Logged in as "${userName}" - now on ${currentUrl}`);
    mkdirSync("assignment/evidence", { recursive: true });
    writeFileSync("assignment/evidence/login-success.png", await driver.takeScreenshot(), "base64");
    await pause(2);
  } finally {
    await driver.quit();
  }
});
import { Builder, Browser, WebDriver } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import { BASE_URL } from "./config.js";

export async function createDriver(): Promise<WebDriver> {
  const options = new chrome.Options();

  if (process.env.HEADLESS === "true") {
    options.addArguments("--headless=new", "--window-size=1366,768");
  } else if (process.env.SLOW_MO === "true") {
    options.addArguments("--start-maximized");
  }

  options.setUserPreferences({
    credentials_enable_service: false,
    "profile.password_manager_enabled": false,
    "profile.password_manager_leak_detection": false
  });
  options.addArguments("--disable-features=PasswordLeakDetection,PasswordCheck");

  if (typeof process.getuid === "function" && process.getuid() === 0) {
    options.addArguments("--no-sandbox", "--disable-dev-shm-usage");
  }

  const driver = await new Builder()
    .forBrowser(Browser.CHROME)
    .setChromeOptions(options)
    .build();

  await driver.get(BASE_URL);
  return driver;
}

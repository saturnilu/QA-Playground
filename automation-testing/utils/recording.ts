import { WebDriver, WebElement } from "selenium-webdriver";

const isRecording = () => process.env.SLOW_MO === "true";

const speed = () => {
  const n = Number(process.env.RECORD_SPEED);
  return n > 0 ? n : 1;
};

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function recordingPause(seconds: number = 2): Promise<void> {
  if (!isRecording()) return;
  await sleep(seconds * 1000 * speed());
}

export const recordingPageLoad = () => recordingPause(4);
export const recordingInteraction = () => recordingPause(2);
export const recordingResult = () => recordingPause(3);
export const recordingBeat = () => recordingPause(0.8);

export async function recordingType(
  element: WebElement,
  text: string,
  delayMs: number = 90
): Promise<void> {
  if (!isRecording()) {
    await element.sendKeys(text);
    return;
  }
  for (const char of text) {
    await element.sendKeys(char);
    await sleep(delayMs * speed());
  }
  await recordingBeat();
}

export async function recordingHighlight(
  driver: WebDriver,
  element: WebElement,
  seconds: number = 1.5
): Promise<void> {
  if (!isRecording()) return;

  await driver.executeScript(
    `const el = arguments[0];
     el.scrollIntoView({ block: "center" });
     el.dataset.prevOutline = el.style.outline;
     el.style.outline = "3px solid #ff3b30";
     el.style.outlineOffset = "2px";`,
    element
  );
  await recordingPause(seconds);
  try {
    await driver.executeScript(
      `arguments[0].style.outline = arguments[0].dataset.prevOutline || "";`,
      element
    );
  } catch {
  }
}

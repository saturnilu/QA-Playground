import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const allSuites = [
  "tests/Login.test.ts",
  "tests/Register.test.ts",
  "tests/Authorization.test.ts",
  "tests/ProductCatalog.test.ts",
  "tests/Search.test.ts",
  "tests/Cart.test.ts",
  "tests/Checkout.test.ts",
  "tests/OrderHistory.test.ts",
  "tests/AdminProduct.test.ts"
];

const args = process.argv.slice(2);
const flags = args.filter((a) => a.startsWith("--"));
const filters = args.filter((a) => !a.startsWith("--")).map((a) => a.toLowerCase());

const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: "1" };
if (flags.includes("--record")) env.SLOW_MO = "true";
if (flags.includes("--headless")) env.HEADLESS = "true";
const speed = flags.find((f) => f.startsWith("--speed="));
if (speed) env.RECORD_SPEED = speed.split("=")[1];

const suites = filters.length
  ? allSuites.filter((file) => filters.some((f) => file.toLowerCase().includes(f)))
  : allSuites;

if (suites.length === 0) {
  console.error(`No test file matches: ${filters.join(", ")}`);
  process.exit(1);
}

mkdirSync("reports", { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");

let failedSuites = 0;
for (const file of suites) {
  console.log(`\nRunning ${file}\n`);
  const name = file.replace("tests/", "").replace(".test.ts", "");

  const result = spawnSync(
    "npx",
    [
      "tsx", "--test",
      "--test-reporter=spec", "--test-reporter-destination=stdout",
      "--test-reporter=junit", `--test-reporter-destination=reports/${stamp}-${name}.xml`,
      file
    ],
    { stdio: "inherit", shell: true, env }
  );

  if (result.status !== 0) failedSuites++;
}

console.log("\nFINAL SUMMARY:");
console.log(`Mode: ${env.SLOW_MO === "true" ? "recording" : "regression"}${env.HEADLESS === "true" ? " (headless)" : ""}`);
console.log(`Total suites: ${suites.length}`);
console.log(`Failed suites: ${failedSuites}`);
console.log(`Passed suites: ${suites.length - failedSuites}`);

process.exitCode = failedSuites > 0 ? 1 : 0;

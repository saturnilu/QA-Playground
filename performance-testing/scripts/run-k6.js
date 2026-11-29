const { spawnSync } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");

const test = process.argv[2];
const allowed = ["smoke", "load", "stress", "order-only"];
if (!allowed.includes(test)) {
  console.error(`Usage: node scripts/run-k6.js <${allowed.join("|")}>`);
  process.exit(1);
}

const root = path.join(__dirname, "..");
const reportsDir = path.join(root, "reports");
fs.mkdirSync(reportsDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const base = path.join(reportsDir, `${stamp}-${test}`);

const result = spawnSync(
  "k6",
  ["run", "--summary-export", `${base}-summary.json`, path.join(root, "tests", `${test}.js`)],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      K6_WEB_DASHBOARD: "true",
      K6_WEB_DASHBOARD_EXPORT: `${base}-dashboard.html`
    }
  }
);

console.log(`\nReports: reports/${stamp}-${test}-dashboard.html, reports/${stamp}-${test}-summary.json`);
process.exit(result.status === null ? 1 : result.status);

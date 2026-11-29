const newman = require("newman");
const path = require("node:path");
const fs = require("node:fs");

const folders = process.argv.slice(2);
if (folders.length > 0) {
  if (!folders.includes("01 Auth")) folders.unshift("01 Auth");
  if (!folders.includes("05 Logout and Cleanup")) folders.push("05 Logout and Cleanup");
}
const reportsDir = path.join(__dirname, "..", "reports");
fs.mkdirSync(reportsDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");

newman.run(
  {
    collection: path.join(__dirname, "..", "collections", "QA-Playground-API.postman_collection.json"),
    environment: path.join(__dirname, "..", "environments", "local.postman_environment.json"),
    envVar: process.env.BASE_URL ? [{ key: "baseUrl", value: process.env.BASE_URL }] : [],
    folder: folders.length > 0 ? folders : undefined,
    reporters: ["cli", "htmlextra", "junit"],
    reporter: {
      htmlextra: {
        export: path.join(reportsDir, `${stamp}-api-report.html`),
        title: "QA Playground API Test Report",
        browserTitle: "QA Playground API",
        showOnlyFails: false
      },
      junit: { export: path.join(reportsDir, `${stamp}-api-junit.xml`) }
    }
  },
  (err, summary) => {
    if (err) {
      console.error(err);
      process.exitCode = 1;
      return;
    }
    const { requests, assertions } = summary.run.stats;
    console.log("\nFINAL SUMMARY:");
    console.log(`Requests: ${requests.total} (failed: ${requests.failed})`);
    console.log(`Assertions: ${assertions.total} (failed: ${assertions.failed})`);
    console.log(`Report: reports/${stamp}-api-report.html`);
    process.exitCode = assertions.failed > 0 || requests.failed > 0 ? 1 : 0;
  }
);

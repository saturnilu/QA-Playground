const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..", "..");

function latest(dir, suffix) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(suffix)).sort();
  if (files.length === 0) return [];
  const stamp = files[files.length - 1].slice(0, 24);
  return files.filter((f) => f.startsWith(stamp)).map((f) => path.join(dir, f));
}

function apiResult() {
  const [file] = latest(path.join(root, "api-testing", "reports"), "-api-junit.xml");
  if (!file) return null;
  const xml = fs.readFileSync(file, "utf8");
  const tcs = new Map();
  for (const m of xml.matchAll(/<testsuite name="[^"]*? \/ (TC-API-[A-Z]+-\d+)[^"]*"[^>]*failures="(\d+)"/g)) {
    tcs.set(m[1], (tcs.get(m[1]) || false) || Number(m[2]) > 0);
  }
  const failed = [...tcs].filter(([, f]) => f).map(([id]) => id);
  return { file, total: tcs.size, failed };
}

function uiResult() {
  const files = latest(path.join(root, "automation-testing", "reports"), ".xml");
  if (files.length === 0) return null;
  let total = 0;
  const failed = [];
  for (const file of files) {
    const xml = fs.readFileSync(file, "utf8");
    for (const m of xml.matchAll(/<testcase name="([^"]*)"[^>]*?(\/>|>([\s\S]*?)<\/testcase>)/g)) {
      total++;
      if (m[3] && m[3].includes("<failure")) failed.push(m[1].split(" - ")[0]);
    }
  }
  return { file: files[0].replace(/-[A-Za-z]+\.xml$/, "-*.xml"), total, failed };
}

function perfResult() {
  const [file] = latest(path.join(root, "performance-testing", "reports"), "-smoke-summary.json");
  if (!file) return null;
  const m = JSON.parse(fs.readFileSync(file, "utf8")).metrics;
  const crossed = [];
  for (const [name, metric] of Object.entries(m)) {
    for (const [rule, failed] of Object.entries(metric.thresholds || {})) {
      if (failed) crossed.push(`${name} ${rule}`);
    }
  }
  return {
    file,
    requests: m.http_reqs.count,
    failRate: m.http_req_failed.value,
    p95: m.http_req_duration["p(95)"],
    crossed
  };
}

const api = apiResult();
const ui = uiResult();
const perf = perfResult();
const rel = (f) => path.relative(root, f).replace(/\\/g, "/");
const uniq = (list) => [...new Set(list)].join(", ");

const lines = ["## QA Playground test run", "", "| Test | Total | Pass | Fail | Report |", "|---|---|---|---|---|"];
lines.push(api
  ? `| API (Newman) | ${api.total} | ${api.total - api.failed.length} | ${api.failed.length} | ${rel(api.file)} |`
  : "| API (Newman) | - | - | - | no report |");
lines.push(ui
  ? `| UI (Selenium) | ${ui.total} | ${ui.total - ui.failed.length} | ${ui.failed.length} | ${rel(ui.file)} |`
  : "| UI (Selenium) | - | - | - | no report |");
lines.push(perf
  ? `| Performance smoke (k6) | ${perf.requests} requests | p95 ${perf.p95.toFixed(1)} ms | ${(perf.failRate * 100).toFixed(2)}% failed, ${perf.crossed.length} threshold crossed | ${rel(perf.file)} |`
  : "| Performance smoke (k6) | - | - | - | no report |");
lines.push("");
lines.push("Failed API and UI tests are expected while the bugs in the Bug Report are still Open.");
if (api && api.failed.length) lines.push("", `API failed: ${uniq(api.failed)}`);
if (ui && ui.failed.length) lines.push("", `UI failed: ${uniq(ui.failed)}`);
if (perf && perf.crossed.length) lines.push("", `k6 thresholds crossed: ${perf.crossed.join(", ")}`);

const text = lines.join("\n") + "\n";
console.log(text);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);

const broken = [];
if (!api) broken.push("API report is missing");
if (!ui) broken.push("UI report is missing");
if (!perf) broken.push("k6 smoke report is missing");
if (perf && (perf.failRate > 0 || perf.crossed.length)) broken.push("k6 smoke test failed");
if (broken.length) {
  console.error(broken.join("\n"));
  process.exitCode = 1;
}

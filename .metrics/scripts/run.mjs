#!/usr/bin/env node
import {
  buildChangeReport,
  formatHistoryText,
  formatReportText,
} from "./report.mjs";

function printUsage() {
  console.error(`Uso:
  node .metrics/scripts/run.mjs <change-slug> [--csv <arquivo.csv>] [--all-rows] [--from <ref>] [--to <ref>]
  node .metrics/scripts/run.mjs history`);
}

const args = process.argv.slice(2);
if (args.length === 0) {
  printUsage();
  process.exit(1);
}

if (args[0] === "history") {
  console.log(formatHistoryText());
  process.exit(0);
}

const changeSlug = args[0];
let csvPath;
let allRows = false;
let fromRef;
let toRef;
for (let i = 1; i < args.length; i++) {
  if (args[i] === "--csv" && args[i + 1]) {
    csvPath = args[i + 1];
    i++;
  } else if (args[i] === "--all-rows") {
    allRows = true;
  } else if (args[i] === "--from" && args[i + 1]) {
    fromRef = args[i + 1];
    i++;
  } else if (args[i] === "--to" && args[i + 1]) {
    toRef = args[i + 1];
    i++;
  }
}

const summary = buildChangeReport(changeSlug, {
  csvPath,
  allRows,
  from: fromRef,
  to: toRef,
});
console.log(formatReportText(summary));
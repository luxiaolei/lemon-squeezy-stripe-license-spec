#!/usr/bin/env node
/**
 * Offline RFC-4180 Lemon Squeezy Licenses CSV Auditor (MIT, zero dependencies).
 * Inspects an exported Lemon Squeezy CSV locally without uploading customer keys anywhere.
 *
 * Usage:
 *   node scripts/audit-ls-csv.mjs --file ./licenses.csv
 */
import fs from "node:fs";

function parseCsvRows(csvText) {
  const cleaned = csvText.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && cleaned[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

const fileIdx = process.argv.indexOf("--file");
if (fileIdx === -1 || !process.argv[fileIdx + 1]) {
  console.error("Usage: node scripts/audit-ls-csv.mjs --file <path-to-ls-export.csv>");
  process.exit(1);
}

const filePath = process.argv[fileIdx + 1];
const raw = fs.readFileSync(filePath, "utf8");
const rows = parseCsvRows(raw);
if (rows.length < 2) {
  console.error("CSV contains no data rows.");
  process.exit(1);
}

const headers = rows[0].map((h) => h.trim().toLowerCase());
const stats = {
  totalRows: rows.length - 1,
  missingKey: 0,
  byStatus: { active: 0, inactive: 0, disabled: 0, expired: 0, other: 0 },
  overLimitCount: 0,
  distinctProducts: new Set(),
};

for (let i = 1; i < rows.length; i++) {
  const cols = rows[i];
  const rec = {};
  headers.forEach((h, idx) => {
    rec[h] = (cols[idx] ?? "").trim();
  });
  const key = rec.license_key || rec.key || rec.code || "";
  if (!key) {
    stats.missingKey++;
    continue;
  }
  const st = (rec.status || "inactive").toLowerCase();
  if (st in stats.byStatus) stats.byStatus[st]++;
  else stats.byStatus.other++;

  const usage = Number(rec.activation_usage || rec.instances_count || 0);
  const limit = Number(rec.activation_limit || rec.activations_limit || 0);
  if (limit > 0 && usage > limit) stats.overLimitCount++;
  if (rec.product_name) stats.distinctProducts.add(rec.product_name);
}

console.log(JSON.stringify({
  file: filePath,
  headers,
  totalRows: stats.totalRows,
  missingKey: stats.missingKey,
  byStatus: stats.byStatus,
  overLimitCount: stats.overLimitCount,
  distinctProducts: [...stats.distinctProducts],
}, null, 2));

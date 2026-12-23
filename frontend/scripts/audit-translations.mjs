import fs from "node:fs";
import path from "node:path";

const localesDir = path.resolve(process.cwd(), "src/locales");
const locales = ["en", "hi", "gu", "mr"];

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) {
      keys.push(full);
      v.forEach((item, idx) => {
        if (item && typeof item === "object") {
          keys.push(...flattenKeys(item, `${full}[${idx}]`));
        }
      });
    } else if (v && typeof v === "object") {
      keys.push(...flattenKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}

function getValue(obj, keyPath) {
  return keyPath.split(".").reduce((acc, part) => {
    const arrMatch = part.match(/^(.+)\[(\d+)\]$/);
    if (arrMatch) {
      return acc?.[arrMatch[1]]?.[Number(arrMatch[2])];
    }
    return acc?.[part];
  }, obj);
}

const loaded = {};
for (const lang of locales) {
  const filePath = path.join(localesDir, `${lang}.json`);
  loaded[lang] = JSON.parse(fs.readFileSync(filePath, "utf8"));
}

const baseKeys = flattenKeys(loaded.en);
let missingCount = 0;

for (const lang of locales) {
  const missing = [];
  for (const key of baseKeys) {
    const val = getValue(loaded[lang], key);
    if (
      val === undefined ||
      val === null ||
      (typeof val === "string" && val.trim() === "") ||
      (Array.isArray(val) && val.length === 0)
    ) {
      missing.push(key);
    }
  }
  if (missing.length > 0) {
    missingCount += missing.length;
    console.error(`[${lang}] Missing keys (${missing.length}):`, missing);
  } else {
    console.log(`[${lang}] OK — ${baseKeys.length}/${baseKeys.length} keys present.`);
  }
}

if (missingCount > 0) {
  process.exit(1);
}
console.log("Translation audit passed with 0 missing keys across EN, HI, GU, MR.");

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Copy the source next to the tests so Node reads it as a module and finds date-fns.
const root = path.resolve(import.meta.dirname, "..");
const copy = path.join(import.meta.dirname, "_parseGalleryDate.tmp.mjs");
fs.copyFileSync(path.join(root, "src/utils/parseGalleryDate.js"), copy);
const { default: parseGalleryDate } = await import(pathToFileURL(copy).href);
fs.unlinkSync(copy);

const ymd = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()];

test("reads every format the date picker writes", () => {
  assert.deepEqual(ymd(parseGalleryDate("03-04-2026")), [2026, 3, 4]);
  assert.deepEqual(ymd(parseGalleryDate("2026-03-04")), [2026, 3, 4]);
  assert.deepEqual(ymd(parseGalleryDate("25/12/2026")), [2026, 12, 25]);
  assert.deepEqual(ymd(parseGalleryDate("December 25, 2026")), [2026, 12, 25]);
  assert.deepEqual(ymd(parseGalleryDate("December 25, 2026 ")), [2026, 12, 25]);
});

test("dd/MM is not read as MM/dd", () => {
  assert.deepEqual(ymd(parseGalleryDate("04/03/2026")), [2026, 3, 4]);
});

test("empty or odd values give null", () => {
  assert.equal(parseGalleryDate(""), null);
  assert.equal(parseGalleryDate(undefined), null);
  assert.equal(parseGalleryDate("not a date"), null);
});

import test from "node:test";
import assert from "node:assert/strict";
import { loadModule } from "./helpers.mjs";

const { default: dateFormatOf } = await loadModule("src/utils/dateFormatOf.js", "dateFormatOf");

test("keeps the four formats of the sidebar", () => {
  for (const format of ["MM-dd-yyyy", "yyyy-MM-dd", "dd/MM/yyyy", "MMMM d, yyyy"]) {
    assert.equal(dateFormatOf(format), format);
  }
  assert.equal(dateFormatOf("MMMM d, yyyy "), "MMMM d, yyyy");
});

test("anything else counts as the default", () => {
  for (const format of [undefined, null, "", 0, 5, {}, [], "YYYY-DD", "n"]) {
    assert.equal(dateFormatOf(format), "MM-dd-yyyy");
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { loadModule } from "./helpers.mjs";

const { convertPxEm } = await loadModule("src/utils/convertPxEm.js", "convertPxEm");

test("a unit switch keeps the size", () => {
  assert.equal(convertPxEm("550px", "550em"), "34.38em");
  assert.equal(convertPxEm("34.38em", "34.38px"), "550px");
  assert.equal(convertPxEm("16px", "16em"), "1em");
});

test("a new number or an empty field is kept as typed", () => {
  assert.equal(convertPxEm("550px", "600px"), "600px");
  assert.equal(convertPxEm("550px", "20em"), "20em");
  assert.equal(convertPxEm("550px", ""), "");
  assert.equal(convertPxEm(undefined, "300px"), "300px");
});

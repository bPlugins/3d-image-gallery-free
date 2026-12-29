import test from "node:test";
import assert from "node:assert/strict";
import { loadModule } from "./helpers.mjs";

const { cssSafeAttributes } = await loadModule("src/utils/cssSafeAttributes.js", "cssSafeAttributes");

test("normal style values are kept", () => {
  const values = ["40px", "#146ef5", "calc(40px + (2 * 5%))", "linear-gradient(135deg, rgb(1,2,3) 0%, #fff 100%)", '"Open Sans", serif'];
  assert.deepEqual(cssSafeAttributes(values), values);
});

test("values that could break out of a declaration are emptied", () => {
  for (const value of ["40px'", "calc(40px", "40px)", "rgb((1", "(]", "1px;}body{", "url(https://example.com/x.png)"]) {
    assert.equal(cssSafeAttributes({ gap: value }).gap, "", value);
  }
});

test("a photo address stays as it is", () => {
  const image = { url: "https://example.com/a(1;2.jpg" };
  assert.deepEqual(cssSafeAttributes(image), image);
});

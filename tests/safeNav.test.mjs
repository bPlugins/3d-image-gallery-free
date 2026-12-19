import test from "node:test";
import assert from "node:assert/strict";
import { loadModule } from "./helpers.mjs";

const m = await loadModule("src/utils/safeNav.js", "safeNav");

const bad = [
  "javascript:alert(1)",
  "JaVaScRiPt:alert(1)",
  "  javascript:alert(1)",
  "java\tscript:alert(1)",
  "data:text/html,<script>alert(1)</script>",
  "vbscript:msgbox(1)",
  "file:///etc/passwd",
  "",
  null,
  undefined,
  42,
];

test("isSafeHttpUrl rejects javascript:, data:, file: and empty values", () => {
  for (const url of bad) assert.equal(m.isSafeHttpUrl(url), false, String(url));
});

test("isSafeHttpUrl accepts http and https links", () => {
  assert.equal(m.isSafeHttpUrl("https://example.com/page"), true);
  assert.equal(m.isSafeHttpUrl("http://example.com"), true);
});

test("safeNavigate never navigates for an unsafe link", () => {
  globalThis.window = { location: { href: "https://site.test/" } };
  for (const url of bad) {
    assert.equal(m.safeNavigate(url), false, String(url));
    assert.equal(window.location.href, "https://site.test/");
  }
  assert.equal(m.safeNavigate("https://example.com/a"), true);
  assert.equal(window.location.href, "https://example.com/a");
  delete globalThis.window;
});

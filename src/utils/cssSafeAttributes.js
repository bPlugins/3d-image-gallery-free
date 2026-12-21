// Block settings are written into a <style> tag. A text value that could end its
// declaration, open or close a rule, start a comment or load another file
// (for example `10px;}body{display:none`, `url(https://example.com/x.png)` or
// `image-set("https://example.com/x.png")`) is
// emptied, so the browser skips that declaration and the default shows.
// Colors, gradients, units and image links never contain these characters.
const UNSAFE = /[{};<>\\]|\/\*|\*\/|@import|expression\s*\(|javascript:|(?:url|image|image-set|cross-fade|element|paint|src)\s*\(/i;

export const cssSafeAttributes = (value) => {
  if ("string" === typeof value) return UNSAFE.test(value) ? "" : value;
  if (Array.isArray(value)) return value.map(cssSafeAttributes);
  if (value && "object" === typeof value) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cssSafeAttributes(item)]));
  }
  return value;
};

export default cssSafeAttributes;

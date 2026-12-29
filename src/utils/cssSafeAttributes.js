// Block settings are written into a <style> tag. A text value that could end its
// declaration, open or close a rule, start a comment or load another file
// (for example `10px;}body{display:none`, `url(https://example.com/x.png)` or
// `image-set("https://example.com/x.png")`) is
// emptied, so the browser skips that declaration and the default shows.
// Colors, gradients and units never contain these characters.
const UNSAFE = /[{};<>\\]|\/\*|\*\/|@import|expression\s*\(|javascript:|(?:url|image|image-set|cross-fade|element|paint|src)\s*\(/i;

// An open quote or bracket would swallow every rule after it.
const isBalanced = (value) => {
  const closers = [];
  let quote = "";
  for (const char of value) {
    if (quote) {
      if (char === "\n") return false;
      if (char === quote) quote = "";
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "(" || char === "[") {
      closers.push(char === "(" ? ")" : "]");
    } else if ((char === ")" || char === "]") && closers.pop() !== char) {
      return false;
    }
  }
  return !quote && !closers.length;
};

// A background photo (`url`) stays as it is: bpl-tools encodes the address when it prints it.
export const cssSafeAttributes = (value, name = "") => {
  if ("string" === typeof value) return "url" === name || (!UNSAFE.test(value) && isBalanced(value)) ? value : "";
  if (Array.isArray(value)) return value.map((item) => cssSafeAttributes(item));
  if (value && "object" === typeof value) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cssSafeAttributes(item, key)]));
  }
  return value;
};

export default cssSafeAttributes;

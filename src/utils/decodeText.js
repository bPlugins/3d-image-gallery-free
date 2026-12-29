import { decodeEntities } from "@wordpress/html-entities";

/**
 * WordPress stores "&" as "&amp;" for authors without the unfiltered_html right. Shows the
 * characters again, only for entities that end with ";" so an address like ?a=1&copy=2 stays.
 */
export const decodeText = (value) =>
  "string" === typeof value && value.includes("&")
    ? value.replace(/&(?:#\d+|#x[\da-f]+|[a-z][\da-z]*);/gi, (entity) => decodeEntities(entity))
    : value;

/** The same for every text in the block attributes. Parts without a change keep their identity. */
export const decodeDeep = (value) => {
  if (!value || "object" !== typeof value) return decodeText(value);
  let changed = false;
  const decoded = Object.entries(value).map(([key, item]) => {
    const next = decodeDeep(item);
    changed = changed || next !== item;
    return [key, next];
  });
  if (!changed) return value;
  return Array.isArray(value) ? decoded.map(([, item]) => item) : Object.fromEntries(decoded);
};

export default decodeText;

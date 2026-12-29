/**
 * Values of a wrong type, such as a list in place of a title, stop the block in the editor.
 * Same rules as bigb_free_clean_items() in includes/attribute-migration.php. The saved
 * block is not touched. Parts without a change keep their identity.
 */
const isObject = (value) => value !== null && "object" === typeof value && !Array.isArray(value);
const isScalar = (value) => ["string", "number", "boolean"].includes(typeof value);

const withTexts = (object, keys) => {
  if (!isObject(object)) return object;
  const wrong = keys.filter((key) => object[key] !== undefined && object[key] !== null && !isScalar(object[key]));
  return wrong.length ? { ...object, ...Object.fromEntries(wrong.map((key) => [key, ""])) } : object;
};

const ITEM_TEXTS = ["title", "subtitle", "description", "alt", "date", "url", "link"];
const cleanItems = (items) => {
  if (!Array.isArray(items)) return items;
  const clean = items.filter(isObject).map((item) => {
    const next = withTexts(item, ITEM_TEXTS);
    return next.images === undefined || Array.isArray(next.images) ? next : { ...next, images: [] };
  });
  return clean.length === items.length && clean.every((item, i) => item === items[i]) ? items : clean;
};

// The font code of bpl-tools reads these two as text. 400 is its own default number.
const cleanFonts = (value) => {
  if (!value || "object" !== typeof value) return value;
  let changed = false;
  const entries = Object.entries(value).flatMap(([key, item]) => {
    let next = item;
    if ("fontFamily" === key || ("fontVariant" === key && 400 !== item)) {
      next = "number" === typeof item ? String(item) : item;
      if (next !== undefined && "string" !== typeof next) {
        changed = true;
        return [];
      }
    } else {
      next = cleanFonts(item);
    }
    changed = changed || next !== item;
    return [[key, next]];
  });
  if (!changed) return value;
  return Array.isArray(value) ? entries.map(([, item]) => item) : Object.fromEntries(entries);
};

const cleanAttributes = (attributes = {}) => {
  const next = {
    watermark: withTexts(attributes.watermark, ["text", "image"]),
    filter: withTexts(attributes.filter, ["allText"]),
    gallery: cleanItems(attributes.gallery),
    imagesData: attributes.imagesData,
  };
  const images = cleanItems(attributes.imagesData?.images);
  if (images !== attributes.imagesData?.images) next.imagesData = { ...attributes.imagesData, images };
  ["titleTypo", "subtitleTypo", "filterBtnTypo", "styles"].forEach((key) => {
    next[key] = cleanFonts(attributes[key]);
  });

  return Object.keys(next).every((key) => next[key] === attributes[key]) ? attributes : { ...attributes, ...next };
};

export default cleanAttributes;

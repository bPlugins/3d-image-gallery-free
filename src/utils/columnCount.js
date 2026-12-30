// More than this gives columns a few pixels wide, and a huge number would freeze the browser.
const MAX_COLUMNS = 50;

/** A saved column value as a whole number, so no other text gets into a class name. */
const columnCount = (value, fallback) => {
  const count = parseInt(value, 10);
  return count >= 1 ? Math.min(count, MAX_COLUMNS) : fallback;
};

export default columnCount;

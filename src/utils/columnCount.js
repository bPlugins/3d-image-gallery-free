/** A saved column value as a whole number, so no other text gets into a class name. */
const columnCount = (value, fallback) => {
  const count = parseInt(value, 10);
  return count >= 1 ? count : fallback;
};

export default columnCount;

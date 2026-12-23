// Sites that used the gallery before 2.4.6 keep the old class names, so their custom CSS still works.
export const legacy = (names) =>
  typeof window !== "undefined" && window.bigbLegacyClasses === false ? "" : names;

export const legacyList = (names) => legacy(names).split(" ").filter(Boolean);

export const styleClass = (styleSl) =>
  styleSl === "styleOne" ? "bigb-style-one" : "bigb-style-default";

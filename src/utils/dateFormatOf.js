const DEFAULT_FORMAT = "MM-dd-yyyy";
const FORMATS = [DEFAULT_FORMAT, "yyyy-MM-dd", "dd/MM/yyyy", "MMMM d, yyyy"];

/** The saved date format. One that is not in the list could stop the editor, so it counts as the default. */
const dateFormatOf = (value) => {
  const saved = String(value || "").trim();
  return FORMATS.includes(saved) ? saved : DEFAULT_FORMAT;
};

export default dateFormatOf;

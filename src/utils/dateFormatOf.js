/** The saved date format as text, a wrong type must not stop the editor. */
const dateFormatOf = (value) => String(value || "MM-dd-yyyy").trim();

export default dateFormatOf;

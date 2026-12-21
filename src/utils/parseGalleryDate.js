import { format, isValid, parse } from "date-fns";

// Formats the global date picker can write into an image.
const FORMATS = ["MM-dd-yyyy", "yyyy-MM-dd", "dd/MM/yyyy", "MMMM d, yyyy"];

// Turn a saved date string back into a Date, or null if it is not one.
export default function parseGalleryDate(value) {
  if (!value || typeof value !== "string") return null;
  const text = value.trim();
  for (const f of FORMATS) {
    const date = parse(text, f, new Date());
    if (isValid(date) && format(date, f) === text) return date;
  }
  const fallback = new Date(text);
  return isValid(fallback) ? fallback : null;
}

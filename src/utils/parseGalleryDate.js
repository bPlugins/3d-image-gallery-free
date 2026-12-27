import { format, isValid, parse } from "date-fns";

// Formats the global date picker can write into an image.
const FORMATS = ["MM-dd-yyyy", "yyyy-MM-dd", "dd/MM/yyyy", "MMMM d, yyyy"];

// The picker format a saved date is written in, or undefined.
export const galleryDateFormat = (value) => {
  if (!value || typeof value !== "string") return undefined;
  const text = value.trim();
  return FORMATS.find((f) => {
    const date = parse(text, f, new Date());
    return isValid(date) && format(date, f) === text;
  });
};

// Turn a saved date string back into a Date, or null if it is not one.
export default function parseGalleryDate(value) {
  if (!value || typeof value !== "string") return null;
  const text = value.trim();
  const known = galleryDateFormat(text);
  if (known) return parse(text, known, new Date());
  // A text without a day or a full year, like "Summer 2019" or "Room 12", stays as typed.
  if (!/\b\d{1,2}(?!\d)/.test(text) || !/\b\d{4}\b/.test(text)) return null;
  const fallback = new Date(text);
  return isValid(fallback) ? fallback : null;
}

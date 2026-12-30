const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * The date picker saves "December 2, 2026" in English. On a page in another language the
 * same day shows in that language. Every other text stays as it was typed.
 */
const localDate = (text) => {
  const lang = window.bigbSiteLanguage || document.documentElement.lang || "en";
  const [, month, day, year] = /^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/.exec(text) || [];
  if (!MONTHS.includes(month) || /^en\b/i.test(lang)) return text;
  try {
    return new Date(year, MONTHS.indexOf(month), day).toLocaleDateString(lang, { year: "numeric", month: "long", day: "numeric" });
  } catch (e) {
    return text;
  }
};

export default localDate;

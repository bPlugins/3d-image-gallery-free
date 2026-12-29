/** Button text: the saved English default (or nothing) shows translated, a typed text as typed. */
const translateDefault = (text, english, translated) =>
  !text || text === english ? translated : text;

export default translateDefault;

// A unit switch keeps the size: "550px" becomes "34.38em", not "550em".
// Any other change (a new number, an empty field) is kept as typed.
const PX_EM = /^(-?\d*\.?\d+)(px|em)$/;

export const convertPxEm = (prev, next) => {
  const [, a, from] = String(prev).match(PX_EM) || [];
  const [, b, to] = String(next).match(PX_EM) || [];
  if (!from || !to || from === to || a !== b) return next;
  return to === "em" ? `${Math.round((b / 16) * 100) / 100}em` : `${Math.round(b * 16)}px`;
};

export default convertPxEm;

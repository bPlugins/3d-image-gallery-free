/** The saved item height. An empty field or 0 would hide every photo, so those show the default. */
const tileHeight = (value) => (!value || parseFloat(value) <= 0 ? "550px" : value);

export default tileHeight;

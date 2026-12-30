// Names of WordPress and the icon library stay as they are.
const SHARED = /^(bigb|components-|block-editor|dashicon|wp-|lucide|is-|has-|hidden$|button(-primary)?$)/;

/** A class name with this plugin's prefix. */
module.exports = (name) => (SHARED.test(name) ? name : `bigb-${name}`);

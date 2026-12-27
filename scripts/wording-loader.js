/**
 * Build-time wording for the shared bpl-tools sources.
 *
 * bpl-tools stays untouched. The free plugin must not promise "locked" or
 * "unlocked" features or anything that is not true for it, so the few lines that
 * do are replaced here while the bundle is built. A line that is not found is skipped.
 */
const REPLACEMENTS = {
	"Remove barriers and unlock premium features.": "See what the Pro version adds.",
	// Gallery posts stay after uninstall, so "every piece" is not true here.
	"When enabled, every piece of %s data is wiped from your database the moment the plugin is uninstalled.": "When enabled, %s settings and cached image sizes are deleted when the plugin is uninstalled. Your galleries are kept.",
	"Yes - you can upgrade any time from your account. We prorate the difference automatically.": "Yes. You can upgrade any time from your account.",
	"All plugin data will be permanently removed if the plugin is uninstalled.": "Settings and cached image sizes will be deleted if the plugin is uninstalled. Your galleries are kept.",
	"Switching this on means that the next time this plugin is uninstalled, all data, configurations, and settings will be permanently removed from your database.": "Switching this on means that the next time this plugin is uninstalled, its settings and cached image sizes will be deleted. Your galleries are kept.",
	// Refund texts follow https://bplugins.com/refund-policy/.
	"14 days money back": "14-day refund policy",
	"Risk-free purchase": "For full-price purchases",
	"Absolutely. Every plan is backed by a 14 days no-questions-asked money-back guarantee.": "Yes. You can request a refund within 14 days of a full-price purchase if the plugin does not work as described and our support team cannot fix it. Details: bplugins.com/refund-policy",
	"Upgrade to Pro and get every feature, future updates, and priority support — backed by a 14 days money-back guarantee.": "Upgrade to Pro and get every feature, future updates, and priority support.",
	"Upgrade or downgrade any time.": "You can move to a bigger plan any time.",
	// This plugin has no docs page yet, so the guide links open its FAQ.
	"'https://bplugins.com/docs/'": "'https://wordpress.org/plugins/3d-image-gallery/#faq'",
	"Read the Full Documentation": "Questions and Answers",
	"Browse guides, settings reference, and examples for every feature.": "Common questions about this plugin, answered on WordPress.org.",
	"Read Documentation →": "Read the FAQ →",
	"'Read Documentation'": "'Read the FAQ'",
	// The button opens the demo of the free Default style.
	"View Demos": "View Demo",
	"Spreed:": "Spread:",
	// No crown beside the upgrade link; a crown reads as a locked feature.
	"{crownIcon}": "",
	// A bare #pricing does not match a route of the hash router.
	"href='#pricing'": "href='#/pricing'",
};

module.exports = function wordingLoader(source) {
	let out = source;
	for (const [from, to] of Object.entries(REPLACEMENTS)) {
		out = out.split(from).join(to);
	}
	// Never shown here, and a crown reads as a locked feature.
	out = out.replace( /export const (crownIcon|upgradeProIcon) = <svg[\s\S]*?<\/svg>;/g, 'export const $1 = null;' );
	return out;
};

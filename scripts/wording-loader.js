const { parse } = require('@babel/parser');
const { default: traverse } = require('@babel/traverse');
const prefixClass = require('./prefix-class');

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
	"Upgrade to Pro and get every feature, future updates, and priority support — backed by a 14 days money-back guarantee.": "Upgrade to Pro for six more layouts, the Media Highlights block and priority support.",
	"Upgrade to Pro for the features marked Pro and priority support, backed by a 14-day money-back guarantee.": "Upgrade to Pro for six more layouts, the Media Highlights block and priority support.",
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
	// No padlock beside "Secure checkout"; a padlock reads as a locked feature.
	"moneyBackIcon, refreshIcon, chatIcon, lockIcon }": "moneyBackIcon, refreshIcon, chatIcon }",
	"icon: lockIcon": "icon: checkCircleIcon",
	// These texts can come from a translation file, so they are shown without innerHTML.
	"<p dangerouslySetInnerHTML={{ __html: step.body }} />": "<SafeHTML as='div' className='stepText' tags={['strong', 'code', 'pre', 'br']} html={step.body} />",
	"<li key={token} dangerouslySetInnerHTML={{ __html: processItem(item) }} />": "<SafeHTML key={token} as='li' tags={['strong', 'code']} html={processItem(item)} />",
	// Names for screen readers, these boxes and buttons have no text.
	"<TextControl value={value || ''} onChange={val => onChange(val)}": "<TextControl aria-label={label || placeholder} value={value || ''} onChange={val => onChange(val)}",
	"<Button className='button button-primary' onClick={open}>": "<Button className='button button-primary' aria-label={__('Upload')} onClick={open}>",
	"<Button icon='edit' onClick=": "<Button icon='edit' aria-label={__('Edit')} onClick=",
	"<Button icon='admin-customizer'": "<Button icon='admin-customizer' aria-label={label || __('Typography')}",
	"className='bPlColorButton' onClick={onToggle}": "className='bPlColorButton' aria-label={label || __('Color')} onClick={onToggle}",
	"themeColors.map(({ color }) =>": "themeColors.map(({ color, name }) =>",
	"className='bPlColorButton' aria-expanded={isOpen} style={{ backgroundColor: color ||": "className='bPlColorButton' aria-label={name || color} aria-expanded={isOpen} style={{ backgroundColor: color ||",
	"onChange={(v) => handleChange(v, val)}": "aria-label={val} onChange={(v) => handleChange(v, val)}",
	"onClick={() => setLink(!link)}": "aria-label={__('Link sides')} aria-pressed={link} onClick={() => setLink(!link)}",
	"className='bplBoxControlLinkButton' onClick": "className='bplBoxControlLinkButton' aria-label={__('Reset')} onClick",
	"<Button onClick={onToggle} aria-expanded={isOpen} icon='edit' />": "<Button onClick={onToggle} aria-label={__('Edit')} aria-expanded={isOpen} icon='edit' />",
	"className={`fcCell ${has ? 'isCheck' : 'isCross'}`} aria-label": "role='img' className={`fcCell ${has ? 'isCheck' : 'isCross'}`} aria-label",
	// The keyboard can scroll the list.
	"<div className='allChangelogs'>": "<div className='allChangelogs' tabIndex={0} role='region' aria-label={__('Changelog')}>",
	// The device names can be translated; the editor still gets the English one it expects.
	"label: 'Desktop'": "label: __('Desktop')",
	"label: 'Tablet'": "label: __('Tablet')",
	"label: 'Mobile'": "label: __('Mobile')",
	"setDevice(targetDevice.label)": "setDevice({ desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' }[targetDevice.name])",
	// The change type is a class name too.
	'changelog ${type}': 'changelog bigb-${type}',
	'changelogBadge ${cls}': 'bigb-changelogBadge bigb-${cls}',
	// A bare #pricing does not match a route of the hash router.
	"href='#pricing'": "href='#/pricing'",
};

// Class names of bpl-tools get this plugin's prefix, so the styles here never reach another
// plugin that uses the same library. webpack.config.js renames them in the CSS.
const prefixClasses = (source) => {
	const out = source
		.replace(/(?<![\w-])(bPl|bpl)(?=[A-Z])/g, 'bigb-$1')
		.replace(/\.(?=itemPanelBody|bpl-button-group-|bpl-buttonGroupHover-)/g, '.bigb-')
		.replace("'--accent'", "'--bigb-accent'");

	const edits = [];
	// "open" marks a text that continues a name started before it, like the end of `a${b}-c`.
	const addText = (start, end, open) => {
		const text = out.slice(start, end);
		edits.push([start, end, text.replace(/(^|\s)([A-Za-z][\w-]*)/g, (all, space, name, at) =>
			open && at === 0 && !space ? all : space + prefixClass(name))]);
	};
	const visit = (node) => {
		switch (node?.type) {
			case 'StringLiteral':
				return addText(node.start + 1, node.end - 1, false);
			case 'JSXExpressionContainer':
				return visit(node.expression);
			case 'TemplateLiteral':
				node.quasis.forEach((quasi, i) => addText(quasi.start, quasi.end, i > 0));
				// "dashicons-${ ... }" is one name and has its prefix already.
				return node.expressions.forEach((part, i) => /(^|\s)$/.test(node.quasis[i].value.raw) && visit(part));
			case 'ConditionalExpression':
				visit(node.consequent);
				return visit(node.alternate);
			case 'LogicalExpression':
				if (node.operator !== '&&') visit(node.left);
				return visit(node.right);
		}
	};
	traverse(parse(out, { sourceType: 'module', plugins: ['jsx'] }), {
		JSXAttribute: ({ node }) => /classname$/i.test(node.name.name) && visit(node.value),
		// className = 'iconButton' in the props of a component.
		AssignmentPattern: ({ node }) => node.left.name === 'className' && visit(node.right),
		VariableDeclarator: ({ node }) => node.id.name === 'cls' && node.init?.type === 'TemplateLiteral' && visit(node.init),
	});
	return edits
		.sort((a, b) => b[0] - a[0])
		.reduce((text, [start, end, names]) => text.slice(0, start) + names + text.slice(end), out);
};

// Some bpl-tools versions have the import already, and a second one breaks the build.
const addImport = (source, line) => source.includes(line) ? source : source.replace(/^import /m, line + '\nimport ');

module.exports = function wordingLoader(source) {
	let out = source;
	for (const [from, to] of Object.entries(REPLACEMENTS)) {
		out = out.split(from).join(to);
	}
	if (out.includes("tags={['strong'")) {
		out = addImport(out, "import SafeHTML from '../../../Components/SafeHTML/SafeHTML';");
	}
	if (/label: __\('Desktop'\)|__\('Link sides'\)/.test(out)) {
		out = addImport(out, "import { __ } from '@wordpress/i18n';");
	}
	// Nothing here cleans an SVG from an address, so the function with the request is left out.
	out = out.replace(/\t\/\/ Sanitize from a File object \/ URL\r?\n\tasync sanitizeFile\(file\) \{[\s\S]*?\r?\n\t\}\r?\n/, '');
	out = prefixClasses(out);
	// Never shown here, and a crown, a padlock or a key reads as a locked feature.
	out = out.replace( /export const (crownIcon|upgradeProIcon|lockIcon|keyIcon) = <svg[\s\S]*?<\/svg>;/g, 'export const $1 = null;' );
	return out;
};

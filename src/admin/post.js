import './post.scss';

window.bigbCopyShortcode = id => {
	var input = document.querySelector('#bigb-admin-shortcode-' + id + ' input');
	var tooltip = document.querySelector('#bigb-admin-shortcode-' + id + ' .bigb-tooltip');
	input.select();
	input.setSelectionRange(0, input.value.length);
	if (!document.execCommand('copy')) return;
	tooltip.textContent = wp.i18n.__('Copied Successfully!', '3d-image-gallery');
	setTimeout(() => {
		tooltip.textContent = wp.i18n.__('Copy To Clipboard', '3d-image-gallery');
	}, 1500);
}
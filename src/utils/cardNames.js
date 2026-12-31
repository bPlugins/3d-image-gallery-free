import { __, sprintf } from "@wordpress/i18n";

// Names of cards without their own text. Only shown in the editor, never saved.

/* translators: %d: number of the card in the gallery */
export const titleHint = (index) => sprintf(__("Title %d", "3d-image-gallery"), index + 1);

/* translators: %d: number of the card in the gallery */
export const subtitleHint = (index) => sprintf(__("Subtitle %d", "3d-image-gallery"), index + 1);

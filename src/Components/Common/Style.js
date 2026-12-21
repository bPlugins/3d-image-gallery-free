import { safeStyleHtml } from "../../utils/sanitizeStyleTag";
import { cssSafeAttributes } from "../../utils/cssSafeAttributes";
import {
  getBackgroundCSS,
  getShadowCSS,
  getTypoCSS,
  getBoxCSS,
} from "../../../../bpl-tools/utils/getCSS.js";

import {
  mobileBreakpoint,
  tabBreakpoint,
} from "../../../../bpl-tools/utils/data";

// Empty until the site owner turns Google Fonts on (see utils/googleFonts.js).
const googleFontLink = (typo) => getTypoCSS("", typo)?.googleFontLink || "";

const Style = ({ attributes: savedAttributes, clientId }) => {
  const {
    gallery = [],
    itemHeight,
    aspectRatio = "original",
    objectFit = "cover",
    columnGap,
    rowGap,
    background,
    shadow: galleryShadow,
    hoverShadow: galleryHoverShadow,
    titleTypo,
    subtitleTypo,
    styles,
    styleSl,
    filter,
    filterBtnColors,
    filterBtnActiveColors,
    filterBtnTypo,
  } = cssSafeAttributes(savedAttributes) || {};

  const {
    title,
    description,
    container,
    columns,
    shadow,
    hoverShadow,
    modal,
    date,
    card,
  } = styles || {};

  const { title: modalTitle, description: modalDescription } = modal || {};
  const {
    height,
    width,
    gap: cardGap,
  } = card || {};

  // Style Default
  const gallerySl = `#bigbImageGallery-${clientId} .bigbImageGallery`;
  const mainSl = `#bigbImageGallery-${clientId}`;

  // Polaroid layout
  const polaroidMainBlockSl = `${mainSl} .bigbImageGallery.${styleSl} .polaroid-gallery`;
  const polaroidWrapperSl = `${polaroidMainBlockSl} .polaroid-wrapper`;
  const polaroidContainerSl = `${polaroidWrapperSl} .polaroid-container`;
  const polaroidImageSl = `${polaroidContainerSl} .polaroid-image`;
  const polaroidTextContent = `${polaroidContainerSl} .bigb-text-content`;
  const polaroidTitleSl = `${polaroidTextContent} .bigb-title`;
  const polaroidDescriptionSl = `${polaroidTextContent} .bigb-description`;
  const polaroidDateSl = `${polaroidTextContent} .bigb-date`;
  const modalTextContentSl = `${polaroidMainBlockSl} .bigb-modal-container .bigb-modal .bigb-text-content`;
  const modalTitleSl = `${modalTextContentSl} .bigb-title`;
  const modalDescriptionSl = `${modalTextContentSl} .bigb-description`;

  const shadowValue =
    shadow?.map((s) => getShadowCSS(s, "box")).join(", ") || "none";

  const hoverShadowValue =
    hoverShadow?.map((s) => getShadowCSS(s, "box")).join(", ") || "none";

  return (
    <>
      {/* Typography & Layout Styles */}
      <style
        dangerouslySetInnerHTML={safeStyleHtml({
          __html: `
          
            ${googleFontLink(titleTypo)}
            ${googleFontLink(subtitleTypo)}
          
			${googleFontLink(title?.typography)}
			${googleFontLink(description?.typography)}

${googleFontLink(date?.typography)}
      ${googleFontLink(modalTitle?.typography)}
      ${googleFontLink(modalDescription?.typography)}

${getTypoCSS(`${gallerySl} .galleryHeader h3`, titleTypo)?.styles || ""}
      ${
        getTypoCSS(`${gallerySl} .galleryHeader h5`, subtitleTypo)?.styles || ""
      }

${getTypoCSS(polaroidTitleSl, title?.typography)?.styles}
      ${getTypoCSS(polaroidDescriptionSl, description?.typography)?.styles}
      ${getTypoCSS(polaroidDateSl, date?.typography)?.styles}
      ${getTypoCSS(modalTitleSl, modalTitle?.typography)?.styles}
      ${
        getTypoCSS(modalDescriptionSl, modalDescription?.typography)
          ?.styles
      }

${gallerySl} .galleryItems {
              grid-gap: ${rowGap} ${columnGap};
            }

            ${gallerySl} .galleryItem {
              ${aspectRatio && aspectRatio !== "original" ? `aspect-ratio: ${aspectRatio}; height: auto !important;` : `height: ${itemHeight};`}
              ${getBackgroundCSS(background)}
              box-shadow: ${getShadowCSS(galleryShadow)};
            }

            ${aspectRatio && aspectRatio !== "original" ? `
            ${gallerySl} .galleryItems .galleryImages img {
              object-fit: ${objectFit || "cover"} !important;
            }
            ` : ""}

            ${gallerySl} .galleryItem:hover,
            ${gallerySl} .galleryItem.nowEditing {
              box-shadow: ${getShadowCSS(galleryHoverShadow)};
            }

            ${mainSl} .bigbFilterBar {
              ${filter?.align ? `justify-content: ${filter.align === 'left' ? 'flex-start' : filter.align === 'right' ? 'flex-end' : 'center'};` : ""}
              ${filter?.margin?.bottom ? `margin-bottom: ${filter.margin.bottom};` : ""}
            }

            ${mainSl} .bigbFilterBar .bigbFilterBtn {
              ${filterBtnColors?.color ? `color: ${filterBtnColors.color};` : ""}
              ${filterBtnColors?.bg ? `background-color: ${filterBtnColors.bg};` : ""}
              ${filterBtnTypo?.fontSize?.desktop ? `font-size: ${filterBtnTypo.fontSize.desktop}px;` : ""}
            }

            ${mainSl} .bigbFilterBar .bigbFilterBtn.bigb-active {
              ${filterBtnActiveColors?.color ? `color: ${filterBtnActiveColors.color};` : ""}
              ${filterBtnActiveColors?.bg ? `background-color: ${filterBtnActiveColors.bg};` : ""}
            }

${polaroidContainerSl}{
		  box-shadow: ${shadowValue};
		  width: ${width?.desktop};
		  overflow: visible;
		}

		${polaroidImageSl}{
		  height: ${height?.desktop};
		}

		${polaroidContainerSl}:hover{
		  box-shadow: ${hoverShadowValue}
		}
			
		${polaroidWrapperSl} {
		  grid-template-columns: repeat(${columns?.desktop}, minmax(0, 300px));
		  gap: ${cardGap?.desktop};
		}

		${modalTitleSl}{
			color: ${modalTitle?.color};
			margin: ${getBoxCSS(title?.margin?.desktop)};
		}

		${modalDescriptionSl}{
			color: ${modalDescription?.color};
			margin: ${getBoxCSS(description?.margin?.desktop)};
		}

		${polaroidTitleSl}{
			color: ${title?.color};
			margin: ${getBoxCSS(title?.margin?.desktop)};
		}

		${polaroidDescriptionSl}{
			color: ${description?.color};
			margin: ${getBoxCSS(description?.margin?.desktop)};
		}

		${polaroidDateSl}{
			color: ${date?.color};
			margin: ${getBoxCSS(date?.margin?.desktop)};
		}

		${polaroidMainBlockSl}{
			${getBackgroundCSS(container?.bg?.desktop)}
				border-radius: ${container?.borderRadius?.top} ${
          container?.borderRadius?.right
        } ${container?.borderRadius?.bottom} ${container?.borderRadius?.left};
			padding: ${getBoxCSS(container?.padding?.desktop)};
			margin: ${getBoxCSS(container?.margin?.desktop)};
		}

${tabBreakpoint}{
			${polaroidTitleSl}{
			margin: ${getBoxCSS(title?.margin?.tablet)};
			}

			${polaroidDescriptionSl}{
			margin: ${getBoxCSS(description?.margin?.tablet)};
			}

			${polaroidMainBlockSl}{
				${getBackgroundCSS(container?.bg?.tablet)}
				padding: ${getBoxCSS(container?.padding?.tablet)};
				margin: ${getBoxCSS(container?.margin?.tablet)};
			}

			${polaroidWrapperSl} {
			  grid-template-columns: repeat(${columns?.tablet}, minmax(0, 300px));
			  gap: ${cardGap?.tablet};
			}

			${polaroidContainerSl}{
				width: ${width?.tablet};
				overflow: visible;
			}

			${polaroidImageSl}{
				height: ${height?.tablet};
			}
		}

		${mobileBreakpoint}{
			${polaroidTitleSl}{
			  margin: ${getBoxCSS(title?.margin?.mobile)};
			}

			${polaroidDescriptionSl}{
			  margin: ${getBoxCSS(description?.margin?.mobile)};
			}

			${polaroidDateSl}{
			  margin: ${getBoxCSS(date?.margin?.mobile)};
			}

			${polaroidMainBlockSl}{
				${getBackgroundCSS(container?.bg?.mobile)}
				padding: ${getBoxCSS(container?.padding?.mobile)};
				margin: ${getBoxCSS(container?.margin?.mobile)};
			}

			${polaroidWrapperSl} {
			  grid-template-columns: repeat(${columns?.mobile}, minmax(0, 300px));
			  gap: ${cardGap?.mobile};
			}

			${polaroidContainerSl}{
			  width: ${width?.mobile};
			  overflow: visible;
			}

			${polaroidImageSl}{
				height: ${height?.mobile};
			}
		}

`.replace(/\s+/g, " "),
        })}
      />

      {/* Per-Item Styles */}
      <style
        dangerouslySetInnerHTML={safeStyleHtml({
          __html: gallery
            ?.map((item, index) => {
              const { colors = {}, btnColors = {} } = item;

              const itemHeaderSl = `${gallerySl} #galleryItem-${index} .galleryHeader`;
              const itemFooterSl = `${gallerySl} #galleryItem-${index} .galleryFooter`;

              const headerBG =
                colors.bgType === "gradient"
                  ? colors.gradient || "transparent"
                  : colors.bg || "transparent";

              const textColor = colors.color || "#000";

              const btnColor = btnColors.color || "#fff";
              const btnBG =
                btnColors.bgType === "gradient"
                  ? btnColors.gradient || "transparent"
                  : btnColors.bg || "transparent";

              return `
                ${itemHeaderSl}::before,
                ${itemFooterSl}::before {
                  background: ${headerBG};
                }

                ${itemHeaderSl} h3,
                ${itemHeaderSl} h5 {
                  color: ${textColor};
                }

                ${itemHeaderSl} .btnClose,
                ${itemHeaderSl} .btnFullscreen,
                ${itemHeaderSl} .btnDownload,
                ${itemHeaderSl} .btnShare {
                  color: ${btnColor};
                  background: ${btnBG};
                }

                ${itemFooterSl} nav.bigb-controls .bigb-control,
                ${itemFooterSl} nav.bigb-controls .controlDot {
                  background: ${btnBG};
                }

                ${itemFooterSl} nav.bigb-controls .controlDot::after {
                  background: ${btnColor};
                }

                ${itemFooterSl} nav.bigb-controls .controlArrow {
                  color: ${btnColor};
                }

`.replace(/\s+/g, " ");
            })
            .join(" "),
        })}
      />
    </>
  );
};

export default Style;

import { styleClass } from "../../utils/legacyClass";
import { safeStyleHtml } from "../../utils/sanitizeStyleTag";
import { cssSafeAttributes } from "../../utils/cssSafeAttributes";
import { cssSafeId } from "../../utils/cssSafeId";
import columnCount from "../../utils/columnCount";
import tileHeight from "../../utils/tileHeight";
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

const filterBtnCSS = (colors) => {
  const { color, bgType, bg, gradient } = colors || {};
  const background = bgType === "gradient" && gradient ? gradient : bg;
  return `${color ? `color: ${color};` : ""} ${background ? `background: ${background};` : ""}`;
};

const Style = ({ attributes: savedAttributes, clientId: rawId }) => {
  const clientId = cssSafeId(rawId);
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
    columns: galleryColumns,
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

  // Filter buttons. The tablet and mobile sizes had no effect before 2.4.6, so an untouched
  // default (14) there still follows the desktop size and saved galleries look the same.
  const filterBtnSl = `${mainSl} .bigbFilterBar .bigbFilterBtn`;
  const { desktop: filterSize, tablet: filterTabSize, mobile: filterMobSize } =
    filterBtnTypo?.fontSize || {};
  const filterTypo = {
    ...filterBtnTypo,
    fontSize: {
      desktop: filterSize,
      tablet: filterTabSize === 14 ? filterSize : filterTabSize,
      mobile: filterMobSize === 14 ? filterSize : filterMobSize,
    },
  };

  // The same for the tablet date margin: only a changed one is printed.
  const tabletDateMargin = getBoxCSS(date?.margin?.tablet);
  const isTabletDateMarginSet =
    date?.margin?.tablet && tabletDateMargin !== "8px 0px 8px 0px";

  // A Polaroid card wider than 300px widens its column.
  const cardColumn = (size) =>
    /^[\d.]+(px|r?em|v[wh])$/.test(size || "") ? `max(300px, ${size})` : "300px";

  // Polaroid layout
  const polaroidMainBlockSl = `${mainSl} .bigbImageGallery.${styleClass(styleSl)} .bigb-polaroid-gallery`;
  const polaroidWrapperSl = `${polaroidMainBlockSl} .bigb-polaroid-wrapper`;
  const polaroidContainerSl = `${polaroidWrapperSl} .bigb-polaroid-container`;
  const polaroidImageSl = `${polaroidContainerSl} .bigb-polaroid-image`;
  const polaroidTextContent = `${polaroidContainerSl} .bigb-text-content`;
  const polaroidTitleSl = `${polaroidTextContent} .bigb-title`;
  const polaroidDescriptionSl = `${polaroidTextContent} .bigb-description`;
  const polaroidDateSl = `${polaroidTextContent} .bigb-date`;
  const modalTextContentSl = `${polaroidMainBlockSl} .bigb-modal-container .bigb-modal .bigb-text-content`;
  const modalTitleSl = `${modalTextContentSl} .bigb-title`;
  const modalDescriptionSl = `${modalTextContentSl} .bigb-description`;

  // The stylesheet covers up to 6 columns. Galleries saved with more get their rule here.
  const extraColumnsCSS = [
    ["desktop", "", "not all and (max-width: 768px)"],
    ["tablet", "-tablet", "(min-width: 576.02px) and (max-width: 768px)"],
    ["mobile", "-mobile", "(max-width: 576px)"],
  ]
    .map(([device, suffix, media]) => {
      const count = columnCount(galleryColumns?.[device], 0);
      return count > 6
        ? `@media ${media} { ${gallerySl} .bigb-gallery-items.bigb-columns${suffix}-${count} { grid-template-columns: repeat(${count}, minmax(0, 1fr)); } }`
        : "";
    })
    .join("");

  const shadowsCSS = (list) =>
    (Array.isArray(list) && list.map((s) => getShadowCSS(s, "box")).join(", ")) || "none";
  const shadowValue = shadowsCSS(shadow);
  const hoverShadowValue = shadowsCSS(hoverShadow);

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
      ${googleFontLink(filterTypo)}

${getTypoCSS(`${gallerySl} .bigb-gallery-header h3`, titleTypo)?.styles || ""}
      ${
        getTypoCSS(`${gallerySl} .bigb-gallery-header h5`, subtitleTypo)?.styles || ""
      }

${getTypoCSS(polaroidTitleSl, title?.typography)?.styles}
      ${getTypoCSS(polaroidDescriptionSl, description?.typography)?.styles}
      ${getTypoCSS(polaroidDateSl, date?.typography)?.styles}
      ${getTypoCSS(modalTitleSl, modalTitle?.typography)?.styles}
      ${
        getTypoCSS(modalDescriptionSl, modalDescription?.typography)
          ?.styles
      }

${extraColumnsCSS}

${gallerySl} .bigb-gallery-items {
              grid-gap: ${rowGap} ${columnGap};
            }

            ${gallerySl} :where(.bigb-gallery-items) .bigb-gallery-item {
              ${aspectRatio && aspectRatio !== "original" ? `aspect-ratio: ${aspectRatio}; height: auto !important;` : `height: ${tileHeight(itemHeight)};`}
            }

            ${gallerySl} .bigb-gallery-item {
              ${getBackgroundCSS(background)}
              box-shadow: ${getShadowCSS(galleryShadow)};
            }

            ${aspectRatio && aspectRatio !== "original" ? `
            ${gallerySl} .bigb-gallery-items .bigb-gallery-images img {
              object-fit: ${objectFit || "cover"} !important;
            }
            ` : ""}

            ${gallerySl} .bigb-gallery-item:hover {
              box-shadow: ${getShadowCSS(galleryHoverShadow)};
            }

            ${mainSl} .bigbFilterBar {
              ${filter?.align ? `justify-content: ${['left', 'right'].includes(filter.align) ? filter.align : 'center'};` : ""}
              ${filter?.margin?.bottom ? `margin-bottom: ${filter.margin.bottom};` : ""}
            }

            ${getTypoCSS(filterBtnSl, filterTypo)?.styles || ""}

            ${filterBtnSl} {
              ${filterBtnCSS(filterBtnColors)}
            }

            ${filterBtnSl}.bigb-active {
              ${filterBtnCSS(filterBtnActiveColors)}
            }

${polaroidContainerSl}{
		  box-shadow: ${shadowValue};
		  width: ${width?.desktop};
		  max-width: 100%;
		  overflow: visible;
		}

		${polaroidImageSl}{
		  height: ${height?.desktop};
		}

		${polaroidContainerSl}:hover{
		  box-shadow: ${hoverShadowValue}
		}
			
		${polaroidWrapperSl} {
		  grid-template-columns: repeat(${columns?.desktop}, minmax(0, ${cardColumn(width?.desktop)}));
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

			${isTabletDateMarginSet ? `${polaroidDateSl}{ margin: ${tabletDateMargin}; }` : ""}

			${polaroidMainBlockSl}{
				${getBackgroundCSS(container?.bg?.tablet)}
				padding: ${getBoxCSS(container?.padding?.tablet)};
				margin: ${getBoxCSS(container?.margin?.tablet)};
			}

			${polaroidWrapperSl} {
			  grid-template-columns: repeat(${columns?.tablet}, minmax(0, ${cardColumn(width?.tablet || width?.desktop)}));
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
			  grid-template-columns: repeat(${columns?.mobile}, minmax(0, ${cardColumn(width?.mobile || width?.tablet || width?.desktop)}));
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
              const colors = item?.colors || {};
              const btnColors = item?.btnColors || {};

              // The grid item and its lightbox copy have their own ids.
              const itemId = `#bigb-gallery-item-${clientId}-${index}`;
              const lightboxId = `#bigb-lightbox-item-${clientId}-${index}`;
              const itemHeaderSl = `${gallerySl} :is(${itemId}, ${lightboxId}) .bigb-gallery-header`;
              const itemFooterSl = `${gallerySl} :is(${itemId}, ${lightboxId}) .bigb-gallery-footer`;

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

                ${itemHeaderSl} .bigb-btn-close,
                ${itemHeaderSl} .bigb-btn-fullscreen,
                ${itemHeaderSl} .bigb-btn-download,
                ${itemHeaderSl} .bigb-btn-share {
                  color: ${btnColor};
                  background: ${btnBG};
                }

                ${itemFooterSl} nav.bigb-controls .bigb-control,
                ${itemFooterSl} nav.bigb-controls .bigb-control-dot {
                  background: ${btnBG};
                }

                ${itemFooterSl} nav.bigb-controls .bigb-control-dot::after {
                  background: ${btnColor};
                }

                ${itemFooterSl} nav.bigb-controls .bigb-control-arrow {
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

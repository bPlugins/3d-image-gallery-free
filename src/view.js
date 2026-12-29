import { legacy, styleClass } from "./utils/legacyClass";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.scss";
import { syncGoogleFonts } from "./utils/googleFonts";
import Style from "./Components/Common/Style";
import Gallery from "./Components/Common/Gallery";
import PolaroidImageGallary from "./Components/Common/PolaroidImageGallery/PolaroidImageGallary";
import ImageFilter from "./Components/Common/ImageFilter";

const FrontendGallery = ({ attributes }) => {
  const [activeAlbum, setActiveAlbum] = useState("*");
  const {
    cId,
    gallery,
    slideSpeed,
    columns,
    styleSl,
    albums = [],
    filter = {},
    watermark = {},
  } = attributes;

  return (
    <>
      <Style attributes={attributes} clientId={cId} />

      {styleSl === "styleDefault" && (
        <div className={`bigbImageGallery ${styleClass(styleSl)} ${legacy(styleSl)}`}>
          <ImageFilter
            albums={albums}
            filter={filter}
            activeAlbum={activeAlbum}
            setActiveAlbum={setActiveAlbum}
          />
          <Gallery
            clientId={cId}
            gallery={gallery}
            slideSpeed={slideSpeed}
            columns={columns}
            itemHeight={attributes?.itemHeight}
            aspectRatio={attributes?.aspectRatio}
            responsive={attributes?.responsive}
            activeAlbum={activeAlbum}
            watermark={watermark}
            disableRightClick={attributes?.disableRightClick}
            enableLightbox={attributes?.enableLightbox}
            showLightboxCounter={attributes?.showLightboxCounter}
            showLightboxFullscreen={attributes?.showLightboxFullscreen}
            showLightboxDownload={attributes?.showLightboxDownload}
            showLightboxShare={attributes?.showLightboxShare}
            enableLoadMore={attributes?.enableLoadMore}
            imagesPerLoad={attributes?.imagesPerLoad}
            loadMoreBtnText={attributes?.loadMoreBtnText}
            loadMoreBtnColors={attributes?.loadMoreBtnColors}
            loadMoreBtnTypo={attributes?.loadMoreBtnTypo}
          />
        </div>
      )}

      {styleSl === "styleOne" && (
        <>
          <ImageFilter
            albums={albums}
            filter={filter}
            activeAlbum={activeAlbum}
            setActiveAlbum={setActiveAlbum}
          />
          <PolaroidImageGallary
            attributes={attributes}
            activeAlbum={activeAlbum}
          />
        </>
      )}
    </>
  );
};

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

const mountGalleries = () => {
  syncGoogleFonts();
  const allImageGallery = document.querySelectorAll(
    ".wp-block-bigb-image-gallery",
  );

  // The styles follow the id of the element, never one from the data: typed HTML could name
  // the id of another gallery there. The same gallery placed twice gets its own id.
  const usedIds = new Set();
  const ownId = (element) => {
    const base = /^bigbImageGallery-([\w-]+)$/.exec(element.id)?.[1] || "gallery";
    let id = base;
    for (let n = 2; usedIds.has(id) || (id !== base && document.getElementById(`bigbImageGallery-${id}`)); n++) {
      id = `${base}-${n}`;
    }
    usedIds.add(id);
    return id;
  };

  allImageGallery.forEach((imageGallery) => {
    const raw = imageGallery?.dataset?.attributes;

    if (!raw || raw === "undefined") return;

    let attributes;
    try {
      attributes = JSON.parse(raw);
    } catch (e) {
      return;
    }
    if (!isPlainObject(attributes)) return;

    // One gallery that cannot be drawn must not stop the ones after it.
    try {
      const cId = ownId(imageGallery);
      imageGallery.id = `bigbImageGallery-${cId}`;
      createRoot(imageGallery).render(<FrontendGallery attributes={{ ...attributes, cId }} />);
      imageGallery.removeAttribute("data-attributes");
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn("Image Gallery Block: a gallery could not be shown", e);
    }
  });
};

// Speed plugins may run this file after the page has loaded.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountGalleries);
} else {
  mountGalleries();
}

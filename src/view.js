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

const mountGalleries = () => {
  syncGoogleFonts();
  const allImageGallery = document.querySelectorAll(
    ".wp-block-bigb-image-gallery",
  );

  const usedIds = new Set();

  allImageGallery.forEach((imageGallery) => {
    const raw = imageGallery?.dataset?.attributes;

    if (!raw || raw === "undefined") return;

    let attributes;
    try {
      attributes = JSON.parse(raw);
    } catch (e) {
      return e;
    }

    // The same gallery placed twice: the second one gets its own id, which its styles use too.
    if (usedIds.has(imageGallery.id)) {
      attributes.cId = `${attributes.cId || ""}-${usedIds.size + 1}`;
      imageGallery.id = `bigbImageGallery-${attributes.cId}`;
    }
    usedIds.add(imageGallery.id);

    createRoot(imageGallery).render(<FrontendGallery attributes={attributes} />);

    imageGallery?.removeAttribute("data-attributes");
  });
};

// Speed plugins may run this file after the page has loaded.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountGalleries);
} else {
  mountGalleries();
}

import { legacy, styleClass } from "../../../utils/legacyClass";
import { useState, useEffect } from "react";
import { __ } from "@wordpress/i18n";
import { Modal } from "../Modal";
import Watermark from "../Watermark";
import EmptyAlbum from "../EmptyAlbum";
import cssSafeAttributes from "../../../utils/cssSafeAttributes";
import { isSafeHttpUrl, safeNavigate } from "../../../utils/safeNav";
import focusFirstNew from "../../../utils/focusFirstNew";
import photosPerLoad from "../../../utils/photosPerLoad";
import localDate from "../../../utils/localDate";
import translateDefault from "../../../utils/translateDefault";
import { responsiveProps, cssLengthToPx } from "../../../utils/imageModel";
import { resolveAlt } from "../../../utils/imageModel";

const PolaroidImageGallary = ({
  attributes,
  activeAlbum = "*",
  isEditor = false,
  editActiveIndex = null,
  onSelectPhoto,
}) => {
  // Card width is fixed by the card style, so size hints come from it; if it
  // cannot be read (%, calc...) fall back to 100vw, which can never blur.
  const cardW = attributes?.styles?.card?.width || {};
  const wDesk = cssLengthToPx(cardW.desktop);
  const wMob = cssLengthToPx(cardW.mobile);
  const polaroidSizes =
    wDesk && wMob
      ? `(max-width: 767px) ${wMob}px, ${wDesk}px`
      : "100vw";
  const { 
    imagesData, 
    styleSl, 
    watermark = {},
    disableRightClick = false,
    enableLightbox = true,
    showLightboxCounter = true,
    showLightboxFullscreen = true,
    showLightboxDownload = true,
    showLightboxShare = true,
    enableLoadMore = false,
    imagesPerLoad: savedPerLoad,
    loadMoreBtnText = "Load More",
    loadMoreBtnColors: savedLoadMoreBtnColors,
    loadMoreBtnTypo,
  } = attributes;
  const imagesPerLoad = photosPerLoad(savedPerLoad);
  const loadMoreBtnColors = cssSafeAttributes(savedLoadMoreBtnColors || {});
  const rawImages = Array.isArray(imagesData?.images) ? imagesData.images : [];
  // An item without a photo shows only in the editor.
  const images = rawImages.filter(
    (img) =>
      (isEditor || img?.url) &&
      (!activeAlbum || activeAlbum === "*" ||
        (Array.isArray(img?.albs) && img.albs.includes(activeAlbum)))
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(enableLoadMore ? imagesPerLoad : rawImages.length);

  useEffect(() => {
    if (enableLoadMore) {
      setVisibleCount(imagesPerLoad);
    }
  }, [enableLoadMore, imagesPerLoad, activeAlbum]);

  const displayedImages = enableLoadMore ? images.slice(0, visibleCount) : images;

  const openModal = (index) => {
    const item = displayedImages[index];
    // In the editor a click opens the settings of the photo.
    if (isEditor) {
      onSelectPhoto?.(rawImages.indexOf(item));
      return;
    }
    if (item?.link && safeNavigate(item.link)) return;
    if (!enableLightbox) return;
    setCurrentImageIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const goToPrevious = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };

  const goToNext = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };

  // A tilt between -5 and 5 degrees, fixed per frame. Drawing it randomly at
  // render time meant every re-render reshuffled every angle on the wall.
  const getRotation = (index) => (((index * 7) % 11) - 5);

  return (
    <div className={`bigbImageGallery ${styleClass(styleSl)} ${legacy(styleSl)}`}>
      <div 
        className={`bigb-polaroid-gallery ${legacy("polaroid-gallery")}`}
        onContextMenu={(e) => disableRightClick && e.preventDefault()}
      >
        <div className={`bigb-justify-center bigb-polaroid-wrapper ${legacy("polaroid-wrapper")}`}>
          {displayedImages?.map((image, index) => {
            const rotation = getRotation(index);
            // Without a link or a lightbox the frame is a plain photo, not a button.
            const isLink = isSafeHttpUrl(image?.link);
            const isActive = isEditor || isLink || enableLightbox;
            const originalIndex = rawImages.indexOf(image);
            return (
              <div
                key={originalIndex}
                className={`bigb-polaroid-container bigb-bg-white bigb-border-8 bigb-border-white bigb-transition-all bigb-duration-300 ${isActive ? "bigb-cursor-pointer" : ""} ${originalIndex === editActiveIndex ? "bigb-now-editing" : ""} ${legacy("polaroid-container")}`}
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: "transform 0.3s ease",
                }}
                onClick={() => openModal(index)}
                role={isActive ? (isLink ? "link" : "button") : undefined}
                tabIndex={isActive ? 0 : undefined}
                aria-label={isActive ? image?.title || __("Open image", "3d-image-gallery") : undefined}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openModal(index);
                  }
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "rotate(0deg) scale(1.05)";
                  e.currentTarget.style.zIndex = "10";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = `rotate(${rotation}deg)`;
                  e.currentTarget.style.zIndex = "0";
                }}>
                <div className={`bigb-polaroid-image bigb-overflow-hidden ${legacy("polaroid-image")}`} style={{ position: "relative" }}>
                  <img
                    src={image?.url}
                    {...responsiveProps(attributes, image?.url, polaroidSizes)}
                    alt={resolveAlt(image, image?.title)}
                    loading="lazy"
                    decoding="async"
                    className="bigb-w-full bigb-h-full bigb-object-cover"
                  />
                  {watermark && <Watermark watermark={watermark} location="gallery" />}
                </div>
                <div className={`bigb-p-4 bigb-text-content bigb-bg-white ${legacy("text-content")}`}>
                  <h3 className={`bigb-title ${legacy("title")}`}>
                    {image?.title}
                  </h3>
                  {image?.description && (
                    <p className={`bigb-description bigb-text-sm bigb-text-gray-600 bigb-mt-1 ${legacy("description")}`}>
                      {image.description}
                    </p>
                  )}
                  {imagesData?.showDate && (
                    <p className={`bigb-date bigb-font-mono ${legacy("date")}`}>
                      {localDate(image.date)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <EmptyAlbum activeAlbum={activeAlbum} count={images.length} />
        {enableLoadMore && visibleCount < images.length && (
          <div style={{ textAlign: "center", marginTop: "30px", marginBottom: "30px" }}>
            <button 
              className={`bigb-load-more ${legacy("bPlButton")}`}
              style={{ 
                padding: "10px 24px", 
                cursor: "pointer", 
                background: loadMoreBtnColors?.bgType === "gradient" ? loadMoreBtnColors?.gradient : (loadMoreBtnColors?.bg || "#146ef5"), 
                color: loadMoreBtnColors?.color || "#fff", 
                border: "none", 
                borderRadius: `${loadMoreBtnTypo?.borderRadius !== undefined ? loadMoreBtnTypo.borderRadius : 4}px`,
                fontSize: `${loadMoreBtnTypo?.fontSize !== undefined ? loadMoreBtnTypo.fontSize : 16}px`
              }}
              onClick={(e) => {
                focusFirstNew(e, displayedImages.length);
                setVisibleCount((prev) => prev + imagesPerLoad);
              }}
            >
              {translateDefault(loadMoreBtnText, "Load More", __("Load More", "3d-image-gallery"))}
            </button>
          </div>
        )}
        <Modal
          isOpen={isModalOpen}
          onClose={closeModal}
          currentImage={images[currentImageIndex]}
          currentIndex={currentImageIndex}
          totalImages={images.length}
          showCounter={showLightboxCounter}
          showFullscreen={showLightboxFullscreen}
          showDownload={showLightboxDownload}
          showShare={showLightboxShare}
          images={images}
          onNext={goToNext}
          onPrev={goToPrevious}
          watermark={watermark}
        />
      </div>
    </div>
  );
};

export default PolaroidImageGallary;

import { legacy, legacyList } from "../../utils/legacyClass";
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  useLayoutEffect,
} from "react";
import { __, sprintf } from "@wordpress/i18n";
import Watermark from "./Watermark";
import EmptyAlbum from "./EmptyAlbum";
import cssSafeAttributes from "../../utils/cssSafeAttributes";
import { isSafeHttpUrl, safeNavigate } from "../../utils/safeNav";
import shareLink from "../../utils/shareLink";
import downloadImage from "../../utils/downloadImage";
import focusWhenVisible from "../../utils/focusWhenVisible";
import trapFocus from "../../utils/trapFocus";
import focusFirstNew from "../../utils/focusFirstNew";
import columnCount from "../../utils/columnCount";
import tileHeight from "../../utils/tileHeight";
import photosPerLoad from "../../utils/photosPerLoad";
import translateDefault from "../../utils/translateDefault";
import { swipeStart, swipeDirection } from "../../utils/swipe";
import {
  resolveAlt,
  responsiveProps,
  coverSizes,
  dropEmptyImages,
} from "../../utils/imageModel";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

const GalleryImages = ({
  images,
  imgIndex = 0,
  wrapper,
  container,
  altText = "",
  imageMeta = [],
  responsive = null,
  sizes,
  eager = false,
  watermark = null,
  location = "gallery",
}) => {
  // Kept per mount: a tile that comes back after filtering counts again. A photo
  // that fails counts too, so one deleted photo does not hide the others.
  const settled = useRef(new Set());
  const onSettled = (index) => {
    settled.current.add(index);
    if (settled.current.size < images.length) return;
    container.current?.classList.add("bigb-gallery-images-loaded", ...legacyList("galleryImagesLoaded"));
    wrapper.current
      ?.querySelector(".bigb-gallery-loader")
      ?.classList.remove("bigb-visible", "visible");
  };

  return (
  <div
    className={`bigb-gallery-images ${legacy("galleryImages")}`}
    ref={container}
    style={{ position: "relative" }}>
    {images?.length > 0 &&
      images.map((image, i) => (
        <img
          key={i}
          className={imgIndex === i ? `bigb-image-visible ${legacy("imageVisible")}` : ""}
          src={image}
          {...responsiveProps({ responsive }, image, sizes?.(responsive?.[image]?.ratio))}
          alt={resolveAlt(
            imageMeta?.[i],
            images.length > 1 ? `${altText} ${i + 1}`.trim() : altText,
          )}
          aria-hidden={location === "popup" && imgIndex !== i ? "true" : undefined}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => onSettled(i)}
          onError={() => onSettled(i)}
        />
      ))}
    {watermark && <Watermark watermark={watermark} location={location} />}
  </div>
  );
};

const GalleryLoader = () => (
  <span className={`bigb-gallery-loader bigb-visible ${legacy("galleryLoader visible")}`}>
    {[...Array(5)].map((_, i) => (
      <span key={i} className={`bigb-bar ${legacy("bar")}`}></span>
    ))}
  </span>
);

// 15 dots fit on every phone. More of them need 16px each beside the arrows, or they push the
// Previous button off the screen. The counter shows the place then.
const dotsFit = (count, width) => count <= 15 || count * 16 + 150 <= width;

const LightboxDots = ({ count, current, label, onSelect }) =>
  [...Array(count)].map((_, i) => (
    <button
      key={i}
      className={`bigb-control bigb-control-dot ${legacy("control controlDot")} ${
        i === current
          ? `bigb-control-dot-active ${legacy("controlDotActive")}`
          : ""
      }`}
      aria-label={sprintf(label, i + 1)}
      aria-current={i === current ? "true" : undefined}
      onClick={() => onSelect(i)}></button>
  ));

const GalleryHeader = ({
  title,

  subtitle,
  onClick,
  counter,
  onFullscreen,
  isFullscreen,
  onDownload,
  onShare,
}) => (
  <header className={`bigb-gallery-header ${legacy("galleryHeader")}`}>
    <div className={`bigb-gallery-headings ${legacy("galleryHeadings")}`}>
      <h3>{title}</h3>
      <h5>{subtitle}</h5>
    </div>
    {counter && (
      <span
        dir="ltr"
        className={`bigb-lightbox-counter ${legacy("galleryLightboxCounter")}`}
        style={{
          margin: "0 12px 0 auto",
          fontSize: "13px",
          fontWeight: "600",
          padding: "4px 12px",
          borderRadius: "9999px",
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          color: "#ffffff",
          letterSpacing: "0.5px",
          backdropFilter: "blur(4px)",
          alignSelf: "center",
          flexShrink: 0,
        }}>
        {counter}
      </span>
    )}
    <div
      className={`bigb-gallery-header-actions ${legacy("galleryHeaderActions")}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        marginLeft: counter ? "0" : "auto",
        flexShrink: 0,
        position: "relative",
        zIndex: 5,
      }}>
      {onShare && (
        <button
          className={`bigb-btn-share ${legacy("btnShare")}`}
          onClick={onShare}
          aria-label={__("Share image link", "3d-image-gallery")}
          style={{
            width: "24px",
            height: "24px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            border: 0,
            borderRadius: "50%",
            cursor: "pointer",
            padding: 0,
            lineHeight: 1,
            alignSelf: "center",
            flexShrink: 0,
          }}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="currentColor">
            <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92c0-1.61-1.31-2.92-2.92-2.92z" />
          </svg>
        </button>
      )}
      {onDownload && (
        <button
          className={`bigb-btn-download ${legacy("btnDownload")}`}
          onClick={onDownload}
          aria-label={__("Download image", "3d-image-gallery")}
          style={{
            width: "24px",
            height: "24px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            border: 0,
            borderRadius: "50%",
            cursor: "pointer",
            padding: 0,
            lineHeight: 1,
            alignSelf: "center",
            flexShrink: 0,
          }}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="currentColor">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
          </svg>
        </button>
      )}
      {onFullscreen && (
        <button
          className={`bigb-btn-fullscreen ${legacy("btnFullscreen")}`}
          onClick={onFullscreen}
          aria-label={
            isFullscreen
              ? __("Exit full screen", "3d-image-gallery")
              : __("Full screen", "3d-image-gallery")
          }
          style={{
            width: "24px",
            height: "24px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            border: 0,
            borderRadius: "50%",
            cursor: "pointer",
            padding: 0,
            lineHeight: 1,
            alignSelf: "center",
            flexShrink: 0,
          }}>
          {isFullscreen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor">
              <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor">
              <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
            </svg>
          )}
        </button>
      )}
      {onClick && (
        <button
          className={`bigb-btn-close ${legacy("btnClose")}`}
          onClick={onClick}
          aria-label={__("Close", "3d-image-gallery")}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
          </svg>
        </button>
      )}
    </div>
  </header>
);

const Gallery = ({
  clientId = "",
  gallery: savedGallery = [],
  slideSpeed,
  columns,
  itemHeight,
  aspectRatio,
  responsive = null,
  isPopup = true,
  editActiveIndex = null,
  setEditActiveIndex = null,
  activeAlbum = "*",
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
}) => {
  const loadMoreBtnColors = cssSafeAttributes(savedLoadMoreBtnColors || {});
  const gallery = useMemo(() => savedGallery.map(dropEmptyImages), [savedGallery]);
  const imagesPerLoad = photosPerLoad(savedPerLoad);
  const columnsDesktop = columnCount(columns?.desktop, 3);
  const columnsTablet = columnCount(columns?.tablet, 2);
  const columnsMobile = columnCount(columns?.mobile, 1);
  const galleryGridRef = useRef(null);
  const prevRectsRef = useRef(new Map());
  const isFirstRenderRef = useRef(true);

  const visibleItems = useMemo(() => {
    return gallery
      .map((item, originalIndex) => ({ ...item, originalIndex }))
      .filter((item) => {
        if (!activeAlbum || activeAlbum === "*") return true;
        return Array.isArray(item?.albs) && item.albs.includes(activeAlbum);
      });
  }, [gallery, activeAlbum]);

  const [visibleCount, setVisibleCount] = useState(
    enableLoadMore ? imagesPerLoad : gallery.length,
  );

  useEffect(() => {
    if (enableLoadMore) {
      setVisibleCount(imagesPerLoad);
    }
  }, [enableLoadMore, imagesPerLoad, activeAlbum]); // Reset on album change too

  const displayedItems = useMemo(
    () => (enableLoadMore ? visibleItems.slice(0, visibleCount) : visibleItems),
    [visibleItems, enableLoadMore, visibleCount],
  );

  useLayoutEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    const container = galleryGridRef.current;
    if (!container) return;

    const prevRects = prevRectsRef.current;
    const containerRect = container.getBoundingClientRect();
    const itemEls = container.querySelectorAll(".bigb-gallery-item[data-item-key]");

    // Moving and new tiles are animated. After that the stylesheet takes over again.
    const clearWhenDone = (el) => {
      const onEnd = (e) => {
        if (e.target !== el) return;
        el.removeEventListener("transitionend", onEnd);
        el.style.transform = el.style.transition = el.style.opacity = "";
      };
      el.addEventListener("transitionend", onEnd);
    };

    if (prevRects.size > 0 && !prefersReducedMotion()) {
      let newCount = 0;
      itemEls.forEach((el) => {
        const key = el.dataset.itemKey;
        const prevData = prevRects.get(key);
        const newRect = el.getBoundingClientRect();

        if (prevData) {
          const dx = prevData.left - (newRect.left - containerRect.left);
          const dy = prevData.top - (newRect.top - containerRect.top);

          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
            el.style.transform = `translate(${dx}px, ${dy}px)`;
            el.style.transition = "none";
            el.getBoundingClientRect();
            el.style.transition = "transform 0.4s cubic-bezier(0.2, 0, 0.2, 1)";
            el.style.transform = "";
            clearWhenDone(el);
          }
        } else {
          const delay = Math.min(newCount++ * 30, 300);
          el.style.opacity = "0";
          el.style.transform = "scale(0.85)";
          el.style.transition = "none";
          el.getBoundingClientRect();
          el.style.transition = `transform 0.4s cubic-bezier(0.2, 0, 0.2, 1) ${delay}ms, opacity 0.4s ease ${delay}ms`;
          el.style.opacity = "1";
          el.style.transform = "scale(1)";
          clearWhenDone(el);
        }
      });
    }

    const nextRects = new Map();
    itemEls.forEach((el) => {
      const key = el.dataset.itemKey;
      nextRects.set(key, {
        left: el.getBoundingClientRect().left - containerRect.left,
        top: el.getBoundingClientRect().top - containerRect.top,
      });
    });
    prevRectsRef.current = nextRects;
  }, [activeAlbum, displayedItems]);
  const popupGallery = useRef(null);
  const popupGalleryItem = useRef(null);
  const popupImgContainer = useRef();
  const activeItemImgLength = useRef(0);

  const [activeIndex, setActiveIndex] = useState(null);
  const [popupImgIndex, setPopupImgIndex] = useState(0);

  const popupItem = gallery[activeIndex];
  activeItemImgLength.current = popupItem?.images?.length || 0;

  const galleryImgIndexes = useRef([]);
  const galleryImgContainerRefs = useRef([]);
  const galleryItemRefs = useRef([]);

  // Grow the per-item ref arrays to match `gallery` (items can be appended
  // -- e.g. bulk-adding from the Media Library -- after these refs were
  // first created). Existing entries are left untouched so mounted items
  // keep their refs; only missing slots are appended.
  while (galleryImgIndexes.current.length < gallery.length) {
    galleryImgIndexes.current.push(0);
  }
  while (galleryImgContainerRefs.current.length < gallery.length) {
    galleryImgContainerRefs.current.push(React.createRef());
  }
  while (galleryItemRefs.current.length < gallery.length) {
    galleryItemRefs.current.push(React.createRef());
  }

  // A saved 0 would change images non-stop, so it uses the default.
  const slideDelay = (slideSpeed > 0 ? slideSpeed : 3) * 1000;

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const intervals = [];

    gallery.forEach((item, index) => {
      if (!item?.images || item.images.length <= 1) return;

      intervals[index] = setInterval(
        () => {
          // Wait while the visitor looks at this tile or has the lightbox open.
          const tile = galleryItemRefs.current[index]?.current;
          if (tile?.matches(":hover, :focus") || popupGallery.current) return;

          galleryImgIndexes.current[index]++;
          if (galleryImgIndexes.current[index] >= item.images.length) {
            galleryImgIndexes.current[index] = 0;
          }

          const container = galleryImgContainerRefs.current[index]?.current;
          if (container) {
            container.childNodes.forEach((el, i) => {
              const isShown = i === galleryImgIndexes.current[index];
              el.classList.toggle("bigb-image-visible", isShown);
              if (legacy("imageVisible")) el.classList.toggle("imageVisible", isShown);
            });
          }
        },
        slideDelay + index * 200,
      );
    });

    return () => intervals.forEach(clearInterval);
  }, [gallery, slideDelay]);

  // The lightbox changes photos by itself until the visitor picks one.
  const isOpen = isPopup && activeIndex !== null;
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  useEffect(() => {
    if (!isOpen) return;
    const update = () => setScreenWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isOpen]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [openCount, setOpenCount] = useState(0);

  useEffect(() => {
    if (!isOpen || !isPlaying || prefersReducedMotion()) return undefined;
    const timer = setInterval(() => {
      setPopupImgIndex((currentIndex) =>
        currentIndex >= activeItemImgLength.current - 1 ? 0 : currentIndex + 1,
      );
    }, slideDelay);
    return () => clearInterval(timer);
  }, [isOpen, isPlaying, activeIndex, slideDelay]);

  const selectImgIndex = useCallback((newIndex) => {
    const total = activeItemImgLength.current;
    if (total <= 0) return;
    setIsPlaying(false);
    setPopupImgIndex(((newIndex % total) + total) % total);
  }, []);

  // An item without a photo has nothing to show in the lightbox. Photos behind
  // Load More are in it too, as in the Polaroid style.
  const lightboxItems = useMemo(
    () => visibleItems.filter((item) => item?.images?.length > 0),
    [visibleItems],
  );

  const navigateItem = useCallback(
    (direction) => {
      if (!lightboxItems.length) return;
      const currentIdx = lightboxItems.findIndex(
        (item) => item.originalIndex === activeIndex,
      );
      if (currentIdx === -1) return;
      const nextIdx =
        (currentIdx + direction + lightboxItems.length) %
        lightboxItems.length;
      const nextOriginalIndex = lightboxItems[nextIdx].originalIndex;
      setActiveIndex(nextOriginalIndex);
      setPopupImgIndex(0);
    },
    [lightboxItems, activeIndex],
  );

  const lastTriggerRef = useRef(null);
  const closeTimer = useRef(null);

  const onClickGalleryItem = useCallback(
    (index) => {
      const item = gallery[index];
      // In the editor a click selects the item, it does not follow the link.
      if (isPopup && item?.link && safeNavigate(item.link)) {
        return;
      }
      // Without a photo there is nothing to open.
      if (isPopup && !(enableLightbox && item?.images?.length)) {
        // In editor (when isPopup is false but it acts as editor), or if lightbox disabled, we still might want to set active index for editing
        if (setEditActiveIndex) setEditActiveIndex(index);
        return;
      }

      lastTriggerRef.current = galleryItemRefs.current[index]?.current || null;
      clearTimeout(closeTimer.current);
      setPopupImgIndex(0);
      setIsPlaying(true);
      setOpenCount((count) => count + 1);
      setActiveIndex(index);
      setEditActiveIndex && setEditActiveIndex(index);
      isPopup && popupGallery.current?.classList.add("bigb-active", ...legacyList("active"));
    },
    [gallery, enableLightbox, isPopup, setEditActiveIndex],
  );

  useEffect(() => {
    if (isPopup && activeIndex !== null && popupGallery.current) {
      requestAnimationFrame(() => {
        popupGallery.current?.classList.add("bigb-active", ...legacyList("active"));
      });
    }
  }, [isPopup, activeIndex]);

  // Focus moves in once, each time the lightbox opens.
  useEffect(() => {
    if (!isOpen) return undefined;
    return focusWhenVisible(() => popupGallery.current?.querySelector(".bigb-btn-close"));
  }, [isOpen, openCount]);

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      popupGallery.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, []);

  const [toastMessage, setToastMessage] = useState(null);
  const touchStartPos = useRef(null);

  const onTouchStart = useCallback((e) => {
    touchStartPos.current = swipeStart(e);
  }, []);

  const onTouchEnd = useCallback(
    (e) => {
      const direction = swipeDirection(touchStartPos.current, e);
      if (!direction) return;
      if (activeItemImgLength.current > 1) {
        selectImgIndex(popupImgIndex + direction);
      } else {
        navigateItem(direction);
      }
    },
    [popupImgIndex, navigateItem, selectImgIndex],
  );

  const handleShare = useCallback((url, title) => {
    shareLink(url, title, () => {
      setToastMessage(__("Link copied to clipboard!", "3d-image-gallery"));
      setTimeout(() => setToastMessage(null), 2500);
    });
  }, []);

  const onClickClose = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    setIsFullscreen(false);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setActiveIndex(null);
    }, 750);
    popupGallery.current?.classList.remove("bigb-active", "active");
    lastTriggerRef.current?.focus?.();
  }, []);

  useEffect(() => {
    if (!isPopup || activeIndex === null) return;

    const handleKeyDown = (e) => {
      // Not while it fades out: focus is already back on the page.
      if (!popupGallery.current?.classList.contains("bigb-active")) return;
      if (e.key === "Escape") {
        onClickClose();
      } else if (e.key === "Tab") {
        trapFocus(e, popupGallery.current);
      } else if (e.key === "ArrowLeft") {
        if (activeItemImgLength.current > 1) {
          selectImgIndex(popupImgIndex - 1);
        } else if (lightboxItems.length > 1) {
          navigateItem(-1);
        }
      } else if (e.key === "ArrowRight") {
        if (activeItemImgLength.current > 1) {
          selectImgIndex(popupImgIndex + 1);
        } else if (lightboxItems.length > 1) {
          navigateItem(1);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [
    isPopup,
    activeIndex,
    popupImgIndex,
    onClickClose,
    selectImgIndex,
    lightboxItems.length,
    navigateItem,
  ]);

  return (
    <>
      <div
        ref={galleryGridRef}
        className={[
          "bigb-gallery-items",
          `bigb-columns-${columnsDesktop}`,
          `bigb-columns-tablet-${columnsTablet}`,
          `bigb-columns-mobile-${columnsMobile}`,
          legacy(
            `galleryItems columns-${columnsDesktop} columns-tablet-${columnsTablet} columns-mobile-${columnsMobile}`,
          ),
        ].join(" ")}
        onContextMenu={(e) => disableRightClick && e.preventDefault()}>
        {displayedItems.map((item) => {
          const originalIndex = item.originalIndex;
          // Without a link or a lightbox the tile is a plain photo, not a button.
          const isLink = isPopup && isSafeHttpUrl(item?.link);
          const isActive = isPopup && (isLink || (enableLightbox && item?.images?.length > 0));
          return (
            <div
              key={originalIndex}
              data-item-key={`item-${originalIndex}`}
              className={`bigb-gallery-item ${legacy("galleryItem")} ${
 editActiveIndex !== null && originalIndex === editActiveIndex
 ? "bigb-now-editing"
 : ""
 }`}
              id={`bigb-gallery-item-${clientId}-${originalIndex}`}
              onClick={() => onClickGalleryItem(originalIndex)}
              ref={galleryItemRefs.current[originalIndex]}
              role={isActive ? (isLink ? "link" : "button") : undefined}
              tabIndex={isActive ? 0 : undefined}
              style={isPopup && !isActive ? { cursor: "default" } : undefined}
              aria-label={
                isActive
                  ? item?.title || __("Open image", "3d-image-gallery")
                  : undefined
              }
              onKeyDown={
                isActive
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onClickGalleryItem(originalIndex);
                      }
                    }
                  : undefined
              }>
              <GalleryImages
                images={item?.images || []}
                imageMeta={item?.imageMeta}
                responsive={responsive}
                sizes={(ratio) => coverSizes(columns, { itemHeight: tileHeight(itemHeight), aspectRatio }, ratio)}
                wrapper={galleryItemRefs.current[originalIndex]}
                container={galleryImgContainerRefs.current[originalIndex]}
                altText={item?.title || __("Gallery image", "3d-image-gallery")}
                watermark={watermark}
                location="gallery"
              />
              {item?.images?.length > 0 && <GalleryLoader />}
              {(item?.title || item?.subtitle) && (
                <GalleryHeader
                  title={item?.title || ""}
                  subtitle={item?.subtitle || ""}
                />
              )}
            </div>
          );
        })}
      </div>
      <EmptyAlbum activeAlbum={activeAlbum} count={visibleItems.length} />
      {enableLoadMore && visibleCount < visibleItems.length && (
        <div
          style={{
            textAlign: "center",
            marginTop: "30px",
            marginBottom: "30px",
          }}>
          <button
            className={`bigb-load-more ${legacy("bPlButton")}`}
            style={{
              padding: "10px 24px",
              cursor: "pointer",
              background:
                loadMoreBtnColors?.bgType === "gradient"
                  ? loadMoreBtnColors?.gradient
                  : loadMoreBtnColors?.bg || "#146ef5",
              color: loadMoreBtnColors?.color || "#fff",
              border: "none",
              borderRadius: `${
                loadMoreBtnTypo?.borderRadius !== undefined
                  ? loadMoreBtnTypo.borderRadius
                  : 4
              }px`,
              fontSize: `${
                loadMoreBtnTypo?.fontSize !== undefined
                  ? loadMoreBtnTypo.fontSize
                  : 16
              }px`,
            }}
            onClick={(e) => {
              focusFirstNew(e, displayedItems.length);
              setVisibleCount((prev) => prev + imagesPerLoad);
            }}>
            {translateDefault(loadMoreBtnText, "Load More", __("Load More", "3d-image-gallery"))}
          </button>
        </div>
      )}
      {isPopup && enableLightbox && popupItem && (
        <div
          className={`bigb-popup ${legacy("popupGallery")}`}
          ref={popupGallery}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label={popupItem?.title || __("Image viewer", "3d-image-gallery")}
          onContextMenu={(e) => disableRightClick && e.preventDefault()}>
          <div className={`bigb-popup-content ${legacy("popupContent")}`}>
            <div
              className={`bigb-gallery-item ${legacy("galleryItem")}`}
              id={`bigb-lightbox-item-${clientId}-${activeIndex}`}
              ref={popupGalleryItem}>
              <GalleryImages
                images={popupItem?.images || []}
                imageMeta={popupItem?.imageMeta}
                imgIndex={popupImgIndex}
                wrapper={popupGalleryItem}
                container={popupImgContainer}
                altText={
                  popupItem?.title || __("Gallery image", "3d-image-gallery")
                }
                eager
                watermark={watermark}
                location="popup"
              />
              {popupItem?.images?.length > 0 && <GalleryLoader />}
              {(() => {
                const currentDisplayIndex = lightboxItems.findIndex(
                  (item) => item.originalIndex === activeIndex,
                );
                const isMultiImg = (popupItem?.images?.length || 0) > 1;
                const activeImgObj =
                  popupItem?.images?.[popupImgIndex] || popupItem?.images?.[0];
                const activeImgUrl =
                  typeof activeImgObj === "string"
                    ? activeImgObj
                    : activeImgObj?.url;
                const showDots = dotsFit(
                  isMultiImg ? popupItem.images.length : lightboxItems.length,
                  screenWidth,
                );
                const counterText = showLightboxCounter || !showDots
                  ? isMultiImg
                    ? `${popupImgIndex + 1} / ${popupItem.images.length}`
                    : lightboxItems.length > 0 && currentDisplayIndex !== -1
                    ? `${currentDisplayIndex + 1} / ${lightboxItems.length}`
                    : null
                  : null;

                return (
                  <>
                    <GalleryHeader
                      title={popupItem?.title || ""}
                      subtitle={popupItem?.subtitle || ""}
                      onClick={onClickClose}
                      counter={counterText}
                      onFullscreen={
                        showLightboxFullscreen ? toggleFullscreen : null
                      }
                      isFullscreen={isFullscreen}
                      onDownload={
                        showLightboxDownload && isSafeHttpUrl(activeImgUrl)
                          ? () => downloadImage(activeImgUrl, popupItem?.title)
                          : null
                      }
                      onShare={
                        showLightboxShare && isSafeHttpUrl(activeImgUrl)
                          ? () => handleShare(activeImgUrl, popupItem?.title)
                          : null
                      }
                    />
                    {isMultiImg ? (
                      <footer className={`bigb-gallery-footer ${legacy("galleryFooter")}`}>
                        <nav className={`bigb-controls ${legacy("controls")}`}>
                          <button
                            className={`bigb-control bigb-control-arrow ${legacy("control controlArrow")}`}
                            aria-label={__("Previous image", "3d-image-gallery")}
                            onClick={() =>
                              selectImgIndex(popupImgIndex - 1)
                            }>
                            &#8592;
                          </button>
                          {showDots && (
                            <LightboxDots
                              count={popupItem.images.length}
                              current={popupImgIndex}
                              /* translators: %d: image number */
                              label={__("Go to image %d", "3d-image-gallery")}
                              onSelect={selectImgIndex}
                            />
                          )}
                          <button
                            className={`bigb-control bigb-control-arrow ${legacy("control controlArrow")}`}
                            aria-label={__("Next image", "3d-image-gallery")}
                            onClick={() =>
                              selectImgIndex(popupImgIndex + 1)
                            }>
                            &#8594;
                          </button>
                        </nav>
                      </footer>
                    ) : lightboxItems.length > 1 ? (
                      <footer className={`bigb-gallery-footer ${legacy("galleryFooter")}`}>
                        <nav className={`bigb-controls ${legacy("controls")}`}>
                          <button
                            className={`bigb-control bigb-control-arrow ${legacy("control controlArrow")}`}
                            aria-label={__(
                              "Previous gallery item",
                              "3d-image-gallery",
                            )}
                            onClick={() => navigateItem(-1)}>
                            &#8592;
                          </button>
                          {showDots && (
                            <LightboxDots
                              count={lightboxItems.length}
                              current={currentDisplayIndex}
                              /* translators: %d: item number */
                              label={__("Go to item %d", "3d-image-gallery")}
                              onSelect={(i) => {
                                setActiveIndex(lightboxItems[i].originalIndex);
                                setPopupImgIndex(0);
                              }}
                            />
                          )}
                          <button
                            className={`bigb-control bigb-control-arrow ${legacy("control controlArrow")}`}
                            aria-label={__(
                              "Next gallery item",
                              "3d-image-gallery",
                            )}
                            onClick={() => navigateItem(1)}>
                            &#8594;
                          </button>
                        </nav>
                      </footer>
                    ) : null}
                  </>
                );
              })()}
            </div>
          </div>
          {toastMessage && (
            <div
              className={`bigb-lightbox-toast ${legacy("lightboxToast")}`}
              role="status"
              style={{
                position: "absolute",
                bottom: "32px",
                left: "50%",
                transform: "translateX(-50%)",
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                color: "#ffffff",
                padding: "8px 16px",
                borderRadius: "8px",
                fontSize: "14px",
                fontWeight: "500",
                zIndex: 50,
                backdropFilter: "blur(6px)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                pointerEvents: "none",
              }}>
              {toastMessage}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Gallery;

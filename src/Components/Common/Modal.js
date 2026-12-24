import { legacy } from "../../utils/legacyClass";
import { useState, useEffect, useRef } from "react";
import { X, ChevronLeft, ChevronRight, Maximize2, Minimize2, Download, Share2 } from "lucide-react";
import { __ } from "@wordpress/i18n";
import Watermark from "./Watermark";
import { resolveAlt } from "../../utils/imageModel";
import shareLink from "../../utils/shareLink";
import trapFocus from "../../utils/trapFocus";
import { isSafeHttpUrl } from "../../utils/safeNav";

export const Modal = ({
  isOpen,
  onClose,
  currentImage,
  currentIndex = 0,
  totalImages = 0,
  showCounter = true,
  showFullscreen = true,
  showDownload = true,
  showShare = true,
  onPrev,
  onNext,
  watermark = null,
}) => {
  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const touchStartPos = useRef({ x: 0, y: 0 });

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartPos.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchEnd = (e) => {
    if (!e.changedTouches || e.changedTouches.length === 0) return;
    const deltaX = e.changedTouches[0].clientX - touchStartPos.current.x;
    const deltaY = e.changedTouches[0].clientY - touchStartPos.current.y;

    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      if (deltaX < 0) {
        onNext();
      } else {
        onPrev();
      }
    }
  };

  const handleDownload = (url, title) => {
    if (!isSafeHttpUrl(url)) return;
    fetch(url)
      .then((res) => res.blob())
      .then((blob) => {
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = blobUrl;
        const ext = url.split(".").pop().split(/[#?]/)[0] || "jpg";
        a.download = `${title ? title.replace(/[^a-z0-9]/gi, "_").toLowerCase() : "image"}.${ext}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(blobUrl);
        document.body.removeChild(a);
      })
      .catch(() => {
        const a = document.createElement("a");
        a.href = url;
        a.download = title || "image";
        a.target = "_blank";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      });
  };

  const handleShare = (url, title) => {
    shareLink(url, title, () => {
      setToastMessage(__("Link copied to clipboard!", "3d-image-gallery"));
      setTimeout(() => setToastMessage(null), 2500);
    });
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      modalRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const handleClose = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        handleClose();
      } else if (e.key === "Tab") {
        trapFocus(e, modalRef.current);
      } else if (e.key === "ArrowLeft") {
        onPrev();
      } else if (e.key === "ArrowRight") {
        onNext();
      }
    };

    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        handleClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose, onPrev, onNext]);

  // Move focus into the dialog on open, and back to whatever opened it once
  // it closes -- without this a keyboard user's focus is silently dropped
  // onto the page body in both directions.
  useEffect(() => {
    if (isOpen) {
      lastTriggerRef.current = document.activeElement;
      closeBtnRef.current?.focus();
    } else {
      lastTriggerRef.current?.focus?.();
    }
  }, [isOpen]);

  if (!isOpen || !currentImage) return null;

  return (
    <div
      className={`bigb-fixed bigb-modal-container bigb-inset-0 bigb-z-50 bigb-flex bigb-items-center bigb-justify-center bigb-bg-black bigb-bg-opacity-90 bigb-transition-opacity bigb-duration-300 ${legacy("modal-container")}`}
      role="dialog"
      aria-modal="true"
      aria-label={currentImage?.title || __("Image viewer", "3d-image-gallery")}
    >
      <div
        ref={modalRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="bigb-relative bigb-max-w-5xl bigb-w-full bigb-max-h-screen bigb-overflow-hidden bigb-p-4 bigb-flex bigb-flex-col bigb-modal">
        {showCounter && totalImages > 0 && (
          <div
            className={`bigb-polaroid-modal-counter ${legacy("polaroid-modal-counter")}`}
            style={{
              position: "absolute",
              top: "16px",
              left: "16px",
              zIndex: 20,
              padding: "4px 12px",
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              color: "#ffffff",
              fontSize: "13px",
              fontWeight: "600",
              borderRadius: "9999px",
              letterSpacing: "0.5px",
              backdropFilter: "blur(4px)",
            }}
          >
            {currentIndex + 1} / {totalImages}
          </div>
        )}
        <div
          className="bigb-absolute bigb-top-4 bigb-right-4 bigb-z-10 bigb-flex bigb-items-center"
          style={{ display: "flex", alignItems: "center", gap: "8px", top: "1rem", right: "1rem", zIndex: 20 }}
        >
          {showShare && (
            <button
              onClick={() => handleShare(typeof currentImage === "string" ? currentImage : currentImage?.url, currentImage?.title)}
              aria-label={__("Share image link", "3d-image-gallery")}
              className="bigb-p-2 bigb-bg-black bigb-bg-opacity-50 bigb-icon-white bigb-rounded-full bigb-hover-bg-opacity-75 bigb-transition-all bigb-duration-200">
              <Share2 size={24} />
            </button>
          )}
          {showDownload && (
            <button
              onClick={() => handleDownload(typeof currentImage === "string" ? currentImage : currentImage?.url, currentImage?.title)}
              aria-label={__("Download image", "3d-image-gallery")}
              className="bigb-p-2 bigb-bg-black bigb-bg-opacity-50 bigb-icon-white bigb-rounded-full bigb-hover-bg-opacity-75 bigb-transition-all bigb-duration-200">
              <Download size={24} />
            </button>
          )}
          {showFullscreen && (
            <button
              onClick={toggleFullscreen}
              aria-label={
                isFullscreen
                  ? __("Exit full screen", "3d-image-gallery")
                  : __("Full screen", "3d-image-gallery")
              }
              className="bigb-p-2 bigb-bg-black bigb-bg-opacity-50 bigb-icon-white bigb-rounded-full bigb-hover-bg-opacity-75 bigb-transition-all bigb-duration-200">
              {isFullscreen ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
            </button>
          )}
          <button
            ref={closeBtnRef}
            onClick={handleClose}
            aria-label={__("Close", "3d-image-gallery")}
            className="bigb-p-2 bigb-bg-black bigb-bg-opacity-50 bigb-icon-white bigb-rounded-full bigb-hover-bg-opacity-75 bigb-transition-all bigb-duration-200">
            <X size={24} />
          </button>
        </div>
        {toastMessage && (
          <div
            className={`bigb-modal-toast ${legacy("modalToast")}`}
            style={{
              position: "absolute",
              bottom: "24px",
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
            }}
          >
            {toastMessage}
          </div>
        )}

        <div className="bigb-flex bigb-items-center bigb-justify-between bigb-w-full bigb-h-full">
          <button
            onClick={onPrev}
            aria-label={__("Previous image", "3d-image-gallery")}
            className="bigb-p-2 bigb-bg-black bigb-bg-opacity-50 bigb-icon-white bigb-rounded-full bigb-hover-bg-opacity-75 bigb-transition-all bigb-duration-200">
            <ChevronLeft size={32} />
          </button>

          <div className="bigb-overflow-hidden bigb-flex-1 bigb-mx-4 bigb-h-full bigb-flex bigb-items-center bigb-justify-center" style={{ position: "relative" }}>
            <img
              src={currentImage?.url}
              alt={resolveAlt(currentImage, currentImage?.title)}
              decoding="async"
              className="bigb-max-h-80vh bigb-object-contain bigb-transition-transform bigb-duration-300"
            />
            {watermark && <Watermark watermark={watermark} location="popup" />}
          </div>

          <button
            onClick={onNext}
            aria-label={__("Next image", "3d-image-gallery")}
            className="bigb-p-2 bigb-bg-black bigb-bg-opacity-50 bigb-icon-white bigb-rounded-full bigb-hover-bg-opacity-75 bigb-transition-all bigb-duration-200">
            <ChevronRight size={32} />
          </button>
        </div>

        <div className={`bigb-text-white bigb-text-center bigb-text-content bigb-pt-4 ${legacy("text-content")}`}>
          <h3 className={`bigb-text-xl bigb-text-white bigb-title ${legacy("title")}`}>
            {currentImage?.title}
          </h3>
          {currentImage?.description && (
            <p className={`bigb-text-gray-300 bigb-mt-1 bigb-text-sm bigb-description ${legacy("description")}`}>
              {currentImage?.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

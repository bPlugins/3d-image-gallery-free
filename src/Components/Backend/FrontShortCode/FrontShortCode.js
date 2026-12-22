import { useRef } from "react";
import { __ } from "@wordpress/i18n";

import "./FrontShortCode.scss";

const FrontShortCode = ({ shortCode }) => {
  const inputRef = useRef(null);
  const tooltip = useRef(null);

  const handleCopyShortCode = () => {
    const input = inputRef.current;
    if (input) {
      input.select();
      const done = () => {
        if (tooltip.current) {
          tooltip.current.textContent = __(
            "Copied Successfully!",
            "3d-image-gallery",
          );
          setTimeout(() => {
            if (tooltip.current) {
              tooltip.current.textContent = __(
                "Copy To Clipboard",
                "3d-image-gallery",
              );
            }
          }, 1500);
        }
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(shortCode).then(done, () => {});
      } else if (document.execCommand("copy")) {
        done();
      }
    }
  };

  return (
    <div className="bigb-shortcode-bar">
      <div className="bigb-shortcode-input-group">
        <input ref={inputRef} readOnly value={shortCode} />
        <button
          type="button"
          onClick={handleCopyShortCode}
          className="bigb-copy-button">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          <span ref={tooltip} className="bigb-shortcode-tooltip">
            {__("Copy To Clipboard", "3d-image-gallery")}
          </span>
        </button>
      </div>
      <span className="bigb-shortcode-label">
        {__("Copy the shortcode and use it anywhere.", "3d-image-gallery")}
      </span>
    </div>
  );
};
export default FrontShortCode;

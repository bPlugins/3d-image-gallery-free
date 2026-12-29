import { legacy } from "../../utils/legacyClass";
import React from "react";
import { __ } from "@wordpress/i18n";
import translateDefault from "../../utils/translateDefault";

const ImageFilter = ({
  albums = [],
  filter = {},
  activeAlbum = "*",
  setActiveAlbum,
}) => {
  if (!filter?.display || !Array.isArray(albums) || albums.length === 0) {
    return null;
  }

  const { allText, align = "center", margin = {} } =
    filter;

  return (
    <div
      className={`bigbFilterBar ${legacy("igFilterBar")}`}
      style={{
        textAlign: align,
        marginBottom: margin?.bottom || "25px",
      }}
    >
      <button
        type="button"
        className={`bigbFilterBtn ${legacy("igFilterBtn")} ${activeAlbum === "*" ? `bigb-active ${legacy("active")}` : ""}`}
        onClick={() => setActiveAlbum("*")}
        aria-pressed={activeAlbum === "*"}
      >
        {translateDefault(allText, "All", __("All", "3d-image-gallery"))}
      </button>
      {albums.map((album, index) => {
        if (typeof album !== "string" || !album.trim()) return null;
        const isCurrent = activeAlbum === album;
        return (
          <button
            key={index}
            type="button"
            className={`bigbFilterBtn ${legacy("igFilterBtn")} ${isCurrent ? `bigb-active ${legacy("active")}` : ""}`}
            onClick={() => setActiveAlbum(album)}
            aria-pressed={isCurrent}
          >
            {album}
          </button>
        );
      })}
    </div>
  );
};

export default ImageFilter;

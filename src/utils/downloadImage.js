import { isSafeHttpUrl } from "./safeNav";

const save = (href, name, newTab = false) => {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  if (newTab) a.target = "_blank";
  document.body.appendChild(a);
  a.click();
  a.remove();
};

/** File name for a download: letters and digits of any language, ending taken from the address. */
export const downloadName = (url, title) => {
  const name = title ? String(title).replace(/[^\p{L}\p{M}\p{N}]/gu, "_").toLowerCase() : "image";
  const ext = /\.([a-z0-9]{2,5})$/i.exec(url.split(/[?#]/)[0])?.[1] || "jpg";
  return `${name}.${ext}`;
};

/** Save a photo. A photo that cannot be read opens in a new tab instead. */
const downloadImage = (url, title) => {
  if (!isSafeHttpUrl(url)) return;
  fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(res.statusText);
      return res.blob();
    })
    .then((blob) => {
      // Some sites answer a deleted photo with a normal page.
      if (blob.type && !blob.type.startsWith("image/")) throw new Error(blob.type);
      const blobUrl = window.URL.createObjectURL(blob);
      save(blobUrl, downloadName(url, title));
      window.URL.revokeObjectURL(blobUrl);
    })
    .catch(() => save(url, title || "image", true));
};

export default downloadImage;

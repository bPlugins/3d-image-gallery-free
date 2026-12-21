// Share a link with the native sheet on phones, otherwise copy it.
// onCopied runs only after the copy really worked.
const legacyCopy = (url) => {
  const input = document.createElement("input");
  input.value = url;
  document.body.appendChild(input);
  input.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (e) {
    ok = false;
  }
  document.body.removeChild(input);
  return ok;
};

const copyLink = (url, onCopied) => {
  const first = navigator.clipboard?.writeText
    ? navigator.clipboard.writeText(url)
    : Promise.reject();
  first
    .catch(() => (legacyCopy(url) ? undefined : Promise.reject()))
    .then(onCopied, () => {});
};

export default function shareLink(url, title, onCopied) {
  if (!url) return;
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isMobile && navigator.share) {
    navigator
      .share({ title: title || document.title, url })
      .catch((e) => {
        if (e?.name !== "AbortError") copyLink(url, onCopied);
      });
    return;
  }
  copyLink(url, onCopied);
}

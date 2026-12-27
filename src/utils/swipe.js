// Reads a one finger swipe. A pinch, or moving around a zoomed page, is not a swipe.
export const swipeStart = (e) =>
  e.touches?.length === 1
    ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
    : null;

/** 1 for next, -1 for previous, 0 when it was no swipe. */
export const swipeDirection = (start, e) => {
  if (!start || !e.changedTouches?.length || window.visualViewport?.scale > 1.01) return 0;
  const deltaX = e.changedTouches[0].clientX - start.x;
  const deltaY = e.changedTouches[0].clientY - start.y;
  if (Math.abs(deltaX) <= 50 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.2) return 0;
  return deltaX < 0 ? 1 : -1;
};

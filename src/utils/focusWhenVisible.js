// The lightbox fades in, and focus() does nothing while its buttons are still hidden,
// so this tries again until the element has focus. Returns a function that stops it.
const focusWhenVisible = (getElement) => {
  let timer;
  let tries = 0;
  const attempt = () => {
    const element = getElement();
    element?.focus();
    if (document.activeElement !== element && ++tries < 20) {
      timer = setTimeout(attempt, 50);
    }
  };
  attempt();
  return () => clearTimeout(timer);
};

export default focusWhenVisible;

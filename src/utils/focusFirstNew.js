// The last Load More click removes the button. Focus then goes to the first new photo.
const focusFirstNew = (event, index) => {
  const button = event.currentTarget;
  const grid = button.parentNode.previousElementSibling;
  setTimeout(() => {
    if (!button.isConnected) grid?.children[index]?.focus({ preventScroll: true });
  });
};

export default focusFirstNew;

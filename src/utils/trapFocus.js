// Keeps Tab inside an open lightbox.
const trapFocus = (event, dialog) => {
  const buttons = dialog?.querySelectorAll("button") || [];
  if (!buttons.length) return;

  const first = buttons[0];
  const last = buttons[buttons.length - 1];
  const active = document.activeElement;
  const outside = !dialog.contains(active);

  if (event.shiftKey ? outside || active === first : outside || active === last) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
};

export default trapFocus;

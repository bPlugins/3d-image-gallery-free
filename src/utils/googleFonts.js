import { setGoogleFonts } from "../../../bpl-tools/utils/googleFonts";

// Google Fonts load only after an administrator turns them on in the
// dashboard Settings. bpl-tools keeps them off until told, so this runs
// before any typography CSS or Typography control renders.
// Only a real true counts: an element with that id on the page would also be "set".
export const syncGoogleFonts = () => {
  setGoogleFonts({ enabled: window.bigbGoogleFonts === true, settingsUrl: "string" === typeof window.bigbGoogleFontsUrl ? window.bigbGoogleFontsUrl : "" });
};

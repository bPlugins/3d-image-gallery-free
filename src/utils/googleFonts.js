import { setGoogleFonts } from "../../../bpl-tools/utils/googleFonts";

// Google Fonts load only after an administrator turns them on in the
// dashboard Settings. bpl-tools keeps them off until told, so this runs
// before any typography CSS or Typography control renders.
export const syncGoogleFonts = () => {
  setGoogleFonts({ enabled: !!window.bigbGoogleFonts, settingsUrl: window.bigbGoogleFontsUrl || "" });
};

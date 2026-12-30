import { useState } from "react";
import { __ } from "@wordpress/i18n";

// Opt-in switch for loading Google Fonts. Saved through admin-ajax.
const GoogleFontsSetting = ({ googleFonts = false, googleFontsNonce, ajaxAction }) => {
  const [enabled, setEnabled] = useState(!!googleFonts);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const onChange = async (e) => {
    const next = e.target.checked;
    const body = new FormData();
    body.append("action", ajaxAction);
    body.append("nonce", googleFontsNonce);
    body.append("enabled", String(next));

    setBusy(true);
    setNotice("");
    try {
      const res = await fetch(window.ajaxurl, { method: "POST", body, credentials: "same-origin" });
      const json = await res.json();
      if (!json.success) throw new Error("save failed");
      setEnabled(!!json.data.enabled);
      setNotice(__("Saved.", "3d-image-gallery"));
    } catch (err) {
      setNotice(__("Could not save the setting.", "3d-image-gallery"));
    }
    setBusy(false);
  };

  return (
    <section className="bigb-settingsCard bigb-fontsCard">
      <header className="bigb-settingsCardHead">
        <div>
          <h2>{__("Google Fonts", "3d-image-gallery")}</h2>
          <p>{__("Loads a Google font you pick in the block's typography settings. Visitors' browsers then connect to Google, which sees their IP address. When off, the block uses the visitor's system fonts.", "3d-image-gallery")}</p>
        </div>
      </header>

      <footer className="bigb-settingsCardFoot">
        <div className="bigb-toggleRow">
          <label className="bigb-settingsToggle">
            <input type="checkbox" checked={enabled} onChange={onChange} disabled={busy} aria-label={__("Load Google Fonts", "3d-image-gallery")} />
            <span className="bigb-toggleSlider" />
          </label>

          <div className="bigb-toggleLabel">
            <strong>{enabled ? __("Google Fonts are ON", "3d-image-gallery") : __("Google Fonts are OFF", "3d-image-gallery")}</strong>
            <span>{enabled ? __("Fonts load from Google", "3d-image-gallery") : __("System fonts are used", "3d-image-gallery")}</span>
          </div>
        </div>

        {busy ? <span className="bigb-settingsSaving">{__("Saving...", "3d-image-gallery")}</span> : notice && <span className="bigb-settingsSaving" role="status">{notice}</span>}
      </footer>
    </section>
  );
};

export default GoogleFontsSetting;

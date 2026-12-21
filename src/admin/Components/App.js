import { __ } from "@wordpress/i18n";
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Demos from "./DemosNewTab";
import Pricing from "../../../../bpl-tools/Admin/Pricing";
import FeatureCompare from "../../../../bpl-tools/Admin/FeatureCompare";
import Settings from "../../../../bpl-tools/Admin/Settings";
import Welcome from "../../../../bpl-tools/Admin/Welcome/Free";

import GoogleFontsSetting from "./GoogleFontsSetting";
import Layout from "./Layout";
import { demoInfo, pricingInfo, welcomeInfo } from "../utils/data";

const App = (props) => {
  const { adminUrl } = props;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout {...props} />}>
          <Route
            index
            element={<Welcome {...props} {...welcomeInfo(adminUrl)} />}
          />

          <Route
            path="welcome"
            element={<Welcome {...props} {...welcomeInfo(adminUrl)} />}
          />

          <Route
            path="demos"
            element={<Demos demoInfo={demoInfo} {...props} />}
          />

          <Route
            path="pricing"
            element={
              <Pricing pricingInfo={pricingInfo} options={{}} {...props} />
            }
          />

          <Route
            path="feature-comparison"
            element={<FeatureCompare plans={["free", "pro"]} {...props} />}
          />

          <Route
            path="settings"
            element={
              <>
                <GoogleFontsSetting {...props} ajaxAction="bigbSaveGoogleFonts" />
                <Settings
                  {...props}
                  ajaxAction="bigbSaveUninstallOption"
                  cleanupItems={[__("Plugin settings and options", "3d-image-gallery"), __("Cached image sizes", "3d-image-gallery")]}
                />
              </>
            }
          />

          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Route>
      </Routes>
    </Router>
  );
};
export default App;

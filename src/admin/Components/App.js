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
import Welcome from "../../../../bpl-tools/Admin/Welcome";

import GoogleFontsSetting from "./GoogleFontsSetting";
import Layout from "./Layout";
import { demoInfo, pricingInfo, welcomeInfo } from "../utils/data";
import getProduct from "../utils/product";

const product = getProduct();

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
              <Pricing product={product} pricingInfo={pricingInfo} options={{}} {...props} />
            }
          />

          <Route
            path="feature-comparison"
            element={<FeatureCompare product={product} plans={["free", "pro"]} {...props} />}
          />

          <Route
            path="settings"
            element={
              <Settings
                {...props}
                ajaxAction="bigbSaveUninstallOption"
                cleanupItems={[__("Plugin settings and options", "3d-image-gallery"), __("Cached image sizes", "3d-image-gallery")]}
              >
                <GoogleFontsSetting {...props} ajaxAction="bigbSaveGoogleFonts" />
              </Settings>
            }
          />

          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Route>
      </Routes>
    </Router>
  );
};
export default App;

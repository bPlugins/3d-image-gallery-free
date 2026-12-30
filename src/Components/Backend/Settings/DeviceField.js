import { Label } from "../../../../../bpl-tools/Components";

import DeviceSwitch from "./DeviceSwitch";

// A control with its own value per device: label and device buttons on one line, the control below.
const DeviceField = ({ label, children }) => (
  <div className="bigb-field">
    <div className="bigb-field-head">
      <Label className="">{label}</Label>
      <DeviceSwitch />
    </div>
    {children}
  </div>
);

export default DeviceField;

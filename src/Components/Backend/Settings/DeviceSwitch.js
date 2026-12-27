import { useSelect } from "@wordpress/data";

import { Device } from "../../../../../bpl-tools/Components";

// The Widgets screen has no device preview, so the buttons would do nothing there.
const DeviceSwitch = () => {
  const hasPreview = useSelect(
    (select) => !!select("core/editor")?.getDeviceType,
    []
  );

  return hasPreview ? <Device /> : null;
};

export default DeviceSwitch;

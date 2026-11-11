// Service worker. Listeners must be registered synchronously at the top level (MV3).
import { registerPreviewCapture } from './previews';
import { registerScreenTime } from './screenTime';

registerPreviewCapture();
registerScreenTime();

chrome.runtime.onInstalled.addListener(({ reason }) => {
  console.info('[newtab-dashboard] installed:', reason);
});

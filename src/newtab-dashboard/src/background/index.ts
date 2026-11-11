// Service worker. Later phases: page preview capture (ADR 0004) and bookmark change events.
chrome.runtime.onInstalled.addListener(({ reason }) => {
  console.info('[newtab-dashboard] installed:', reason);
});

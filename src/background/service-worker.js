const DEFAULT_ENABLED = true;
importScripts("../shared/settings.js");

chrome.runtime.onInstalled.addListener(async (details) => {
  const { enabled } = await chrome.storage.local.get("enabled");
  if (typeof enabled !== "boolean") {
    await chrome.storage.local.set({ enabled: DEFAULT_ENABLED });
  }

  const { [EmailLinkWarningSettings.STORAGE_KEY]: savedSettings } =
    await chrome.storage.local.get(EmailLinkWarningSettings.STORAGE_KEY);
  if (!savedSettings) {
    await EmailLinkWarningSettings.writeSettings(EmailLinkWarningSettings.DEFAULT_SETTINGS);
  }

  if (details.reason === "install") {
    await chrome.runtime.openOptionsPage();
  }
});

const DEFAULT_ENABLED = true;
importScripts("../shared/settings.js");

function isAllowedOptionsRequestSender(sender) {
  if (sender.id !== chrome.runtime.id || !sender.tab || typeof sender.url !== "string") {
    return false;
  }

  try {
    const senderUrl = new URL(sender.url);
    const webmailHosts = new Set([
      "mail.google.com",
      "outlook.live.com",
      "outlook.office.com",
      "outlook.office365.com",
    ]);

    if (senderUrl.protocol === "https:" && webmailHosts.has(senderUrl.hostname)) {
      return true;
    }

    return senderUrl.protocol === "http:" &&
      senderUrl.hostname === "127.0.0.1" &&
      senderUrl.pathname === "/dev/test-page.html";
  } catch {
    return false;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "open-options-page") return false;
  if (!isAllowedOptionsRequestSender(sender)) {
    sendResponse({ ok: false });
    return false;
  }

  chrome.runtime.openOptionsPage()
    .then(() => sendResponse({ ok: true }))
    .catch(() => sendResponse({ ok: false }));
  return true;
});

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

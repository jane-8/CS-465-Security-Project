(() => {
  // Keep provider detection in one place; each adapter returns the same context shape.
  const OUTLOOK_HOSTS = new Set([
    "outlook.live.com",
    "outlook.office.com",
    "outlook.office365.com",
  ]);

  function getContext(anchor, scanCache) {
    // The scanner passes a short-lived cache; adapters key shared email fields by message-body node.
    // The demo adapter is deliberately limited to its one local test page.
    if (location.hostname === "127.0.0.1" && location.pathname === "/dev/test-page.html") {
      return globalThis.EmailLinkWarningDemoInboxAdapter?.getContext(anchor, scanCache) || null;
    }

    if (location.hostname === "mail.google.com") {
      return globalThis.EmailLinkWarningGmailAdapter?.getContext(anchor, scanCache) || null;
    }
    if (OUTLOOK_HOSTS.has(location.hostname)) {
      return globalThis.EmailLinkWarningOutlookAdapter?.getContext(anchor, scanCache) || null;
    }

    return null;
  }

  globalThis.EmailLinkWarningEmailContext = { getContext };
})();

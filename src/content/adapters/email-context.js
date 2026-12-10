(() => {
  const OUTLOOK_HOSTS = new Set([
    "outlook.live.com",
    "outlook.office.com",
    "outlook.office365.com",
  ]);

  function getContext(anchor) {
    if (location.hostname === "127.0.0.1" && location.pathname === "/dev/test-page.html") {
      return globalThis.EmailLinkWarningDemoInboxAdapter?.getContext(anchor) || null;
    }

    if (location.hostname === "mail.google.com") {
      return globalThis.EmailLinkWarningGmailAdapter?.getContext(anchor) || null;
    }
    if (OUTLOOK_HOSTS.has(location.hostname)) {
      return globalThis.EmailLinkWarningOutlookAdapter?.getContext(anchor) || null;
    }

    return null;
  }

  globalThis.EmailLinkWarningEmailContext = { getContext };
})();

(() => {
  const OUTLOOK_HOSTS = new Set([
    "outlook.live.com",
    "outlook.office.com",
    "outlook.office365.com",
  ]);

  function getContext(anchor) {
    const demoContext = globalThis.EmailLinkWarningDemoInboxAdapter?.getContext(anchor);
    if (demoContext) return demoContext;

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

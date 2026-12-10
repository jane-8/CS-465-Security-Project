(() => {
  function getContext(anchor) {
    const demoContext = globalThis.EmailLinkWarningDemoInboxAdapter?.getContext(anchor);
    if (demoContext) return demoContext;

    if (location.hostname === "mail.google.com") {
      return globalThis.EmailLinkWarningGmailAdapter?.getContext(anchor) || null;
    }

    return null;
  }

  globalThis.EmailLinkWarningEmailContext = { getContext };
})();

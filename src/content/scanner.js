(() => {
  // Remember which anchors already have a click handler so SPA updates don't add duplicates.
  const checkedLinks = new WeakSet();
  let enabled = true;
  let extensionSettings = EmailLinkWarningSettings.normalizeSettings();
  let scanQueued = false;

  function getReasons(anchor, emailContext) {
    // Combine provider-independent email clues with URL clues for this link.
    if (!emailContext) return [];
    const emailReasons = EmailLinkWarningEmailRules.getReasons(emailContext, extensionSettings);
    return [...emailReasons, ...EmailLinkWarningLinkRules.getReasons(anchor)];
  }

  function getReviewRequest(reasons, emailContext) {
    if (!emailContext) return null;

    const trustedContact = extensionSettings.trustedContacts.find(
      (contact) => contact.id === extensionSettings.primaryContactId,
    );
    if (!trustedContact) return null;

    return {
      parentName: extensionSettings.parentName,
      trustedPerson: trustedContact.name,
      trustedContactId: trustedContact.id,
      sender: emailContext.sender,
      subject: emailContext.subject,
      excerpt: emailContext.excerpt,
      linkText: emailContext.linkText,
      linkDestination: emailContext.linkDestination,
      reasons,
      shareDefaults: extensionSettings.shareDefaults,
      shareMode: extensionSettings.shareMode,
      // The review queue exists only in the fake inbox; live mail providers show general advice.
      canSubmitRequest: emailContext.source === "demo-inbox",
    };
  }

  function showPauseScreenForLink(anchor, emailContext, reasons) {
    if (!anchor.isConnected || !enabled) return;

    const currentContext = emailContext || EmailLinkWarningEmailContext.getContext(anchor);
    const currentReasons = reasons || getReasons(anchor, currentContext);
    if (currentReasons.length === 0) return;

    const reviewRequest = getReviewRequest(currentReasons, currentContext);
    const summary = EmailLinkWarningEmailRules.getSummary(currentContext);
    window.EmailLinkWarningUI.showPauseScreen(
      anchor,
      currentReasons,
      (destination, target) => {
        if (target === "_self") {
          window.location.assign(destination);
        } else {
          window.open(destination, target, "noopener,noreferrer");
        }
      },
      reviewRequest,
      summary,
      currentContext?.subject || "",
      extensionSettings.avatar,
    );
  }

  function inspect(anchor) {
    if (!anchor.isConnected || !anchor.href) return;
    if (!enabled) return;

    const emailContext = EmailLinkWarningEmailContext.getContext(anchor);
    const reasons = getReasons(anchor, emailContext);
    if (reasons.length === 0) return;

    // The fake inbox, Gmail, and Outlook show the prompt beside flagged links in message bodies.
    if (
      emailContext.source === "demo-inbox" ||
      emailContext.source === "gmail" ||
      emailContext.source === "outlook"
    ) {
      EmailLinkWarningUI.addEmailAvatarNudge(
        anchor,
        () => showPauseScreenForLink(anchor),
        extensionSettings.avatar,
        emailContext.source,
      );
    }

    if (checkedLinks.has(anchor)) return;
    checkedLinks.add(anchor);

    anchor.addEventListener("click", (event) => {
      if (!enabled) return;
      const latestEmailContext = EmailLinkWarningEmailContext.getContext(anchor);
      const latestReasons = getReasons(anchor, latestEmailContext);
      if (latestReasons.length === 0) return;
      event.preventDefault();
      event.stopPropagation();
      showPauseScreenForLink(anchor, latestEmailContext, latestReasons);
    }, true);
  }

  function scan() {
    // Recheck anchors after provider UI changes, but install at most one handler per anchor.
    scanQueued = false;
    document.querySelectorAll("a[href]").forEach(inspect);
  }

  function queueScan() {
    // Coalesce bursts of DOM mutations into one scan on the next animation frame.
    if (scanQueued) return;
    scanQueued = true;
    window.requestAnimationFrame(scan);
  }

  chrome.storage.local.get({ enabled: true }, async (settings) => {
    enabled = settings.enabled !== false;
    extensionSettings = await EmailLinkWarningSettings.readSettings();
    scan();
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (changes.enabled) enabled = changes.enabled.newValue !== false;
    if (changes[EmailLinkWarningSettings.STORAGE_KEY]) {
      extensionSettings = EmailLinkWarningSettings.normalizeSettings(
        changes[EmailLinkWarningSettings.STORAGE_KEY].newValue,
      );
    }
    if (changes.enabled || changes[EmailLinkWarningSettings.STORAGE_KEY]) scan();
  });

  // Gmail and Outlook are single-page apps, so watch for links added after initial load.
  new MutationObserver(queueScan).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["href"]
  });
})();

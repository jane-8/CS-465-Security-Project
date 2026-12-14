(() => {
  // Remember which anchors already have a click handler so SPA updates don't add duplicates.
  const checkedLinks = new WeakSet();
  let enabled = true;
  let extensionSettings = EmailLinkWarningSettings.normalizeSettings();
  let scanQueued = false;

  function getReasons(anchor, emailContext) {
    // Combine provider-independent email clues with URL clues for this link.
    if (!emailContext) return [];
    let linkProtocol = "";
    try {
      linkProtocol = new URL(anchor.href).protocol.toLowerCase();
    } catch {
      // Let the URL rules report unreadable destinations as a concern.
    }
    // Email addresses and phone actions are not web destinations, so email-level clues do not apply.
    if (linkProtocol === "mailto:" || linkProtocol === "tel:") return [];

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

  function getMessageBody(anchor, source) {
    if (source === "demo-inbox") return anchor.closest("[data-demo-email]");
    if (source === "gmail") return anchor.closest(".a3s");
    if (source === "outlook") {
      return anchor.closest('[role="document"], [aria-label="Message body"]');
    }
    return null;
  }

  function isVisibleEmailLink(anchor) {
    // Gmail can keep hidden or accessibility-only copies of message links in its DOM.
    if (!anchor.getClientRects().length || anchor.closest('[hidden], [aria-hidden="true"]')) {
      return false;
    }
    const style = window.getComputedStyle(anchor);
    return style.display !== "none" &&
      style.visibility !== "hidden" &&
      style.visibility !== "collapse";
  }

  function attachClickHandler(anchor) {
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
    // Reuse shared email details within this scan; a new scan gets a fresh cache after DOM changes.
    scanQueued = false;
    if (!enabled) return;

    const messageGroups = new Map();
    const messageContextCache = new Map();
    document.querySelectorAll("a[href]").forEach((anchor) => {
      if (!anchor.isConnected || !anchor.href || !isVisibleEmailLink(anchor)) return;
      const emailContext = EmailLinkWarningEmailContext.getContext(anchor, messageContextCache);
      if (!emailContext) return;

      const reasons = getReasons(anchor, emailContext);
      if (reasons.length > 0) attachClickHandler(anchor);

      const messageBody = getMessageBody(anchor, emailContext.source);
      if (!messageBody) return;
      let group = messageGroups.get(messageBody);
      if (!group) {
        group = { source: emailContext.source, flaggedLinks: [] };
        messageGroups.set(messageBody, group);
      }
      if (reasons.length > 0) group.flaggedLinks.push(anchor);
    });

    messageGroups.forEach(({ source, flaggedLinks }, messageBody) => {
      EmailLinkWarningUI.renderMessageLinkPrompts(
        messageBody,
        source,
        flaggedLinks,
        extensionSettings.avatar,
        (anchor) => showPauseScreenForLink(anchor),
      );
    });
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

(() => {
  const checkedLinks = new WeakSet();
  let enabled = true;
  let extensionSettings = EmailLinkWarningSettings.normalizeSettings();
  let scanQueued = false;

  function cleanHost(hostname) {
    return hostname.toLowerCase().replace(/^www\./, "");
  }

  function isIpAddress(hostname) {
    return /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(":");
  }

  function getReasons(anchor, emailContext) {
    const reasons = emailContext?.reasons ? [...emailContext.reasons] : [];
    let destination;

    try {
      destination = new URL(anchor.href);
    } catch {
      return [...reasons, "destination could not be read"];
    }

    if (destination.protocol === "mailto:" || destination.protocol === "tel:") return reasons;
    if (destination.protocol !== "http:" && destination.protocol !== "https:") {
      return [...reasons, "uses an unexpected link type"];
    }

    if (destination.protocol !== "https:") reasons.push("not using HTTPS");
    if (destination.username || destination.password) reasons.push("contains login information");
    if (destination.hostname.startsWith("xn--") || destination.hostname.includes(".xn--")) {
      reasons.push("uses an internationalized domain name");
    }
    if (isIpAddress(destination.hostname)) reasons.push("uses an IP address instead of a domain name");

    const visibleText = anchor.textContent.trim();
    if (/^https?:\/\//i.test(visibleText)) {
      try {
        const displayed = new URL(visibleText);
        if (cleanHost(displayed.hostname) !== cleanHost(destination.hostname)) {
          reasons.push("displayed address does not match destination");
        }
      } catch {
        reasons.push("displayed address is malformed");
      }
    }

    return reasons;
  }

  function getReviewRequest(reasons, emailContext) {
    if (!emailContext) return null;

    const trustedContact = extensionSettings.trustedContacts.find(
      (contact) => contact.id === extensionSettings.primaryContactId,
    );
    if (!trustedContact) return null;

    return {
      trustedPerson: trustedContact.name,
      trustedContactId: trustedContact.id,
      sender: emailContext.sender,
      subject: emailContext.subject,
      excerpt: emailContext.excerpt,
      linkText: emailContext.linkText,
      linkDestination: emailContext.linkDestination,
      reasons,
      shareDefaults: extensionSettings.shareDefaults,
    };
  }

  function inspect(anchor) {
    if (!anchor.isConnected || !anchor.href) return;
    if (!enabled) return;

    const emailContext = EmailLinkWarningEmailContext.getContext(anchor);
    const reasons = getReasons(anchor, emailContext);
    if (reasons.length === 0) return;

    if (checkedLinks.has(anchor)) return;
    checkedLinks.add(anchor);

    anchor.addEventListener("click", (event) => {
      if (!enabled) return;
      const latestEmailContext = EmailLinkWarningEmailContext.getContext(anchor);
      const latestReasons = getReasons(anchor, latestEmailContext);
      if (latestReasons.length === 0) return;
      event.preventDefault();
      event.stopPropagation();
      const reviewRequest = getReviewRequest(latestReasons, latestEmailContext);
      window.EmailLinkWarningUI.showPauseScreen(
        anchor,
        latestReasons,
        (destination, target) => {
          if (target === "_self") {
            window.location.assign(destination);
          } else {
            window.open(destination, target, "noopener,noreferrer");
          }
        },
        reviewRequest,
      );
    }, true);
  }

  function scan() {
    scanQueued = false;
    document.querySelectorAll("a[href]").forEach(inspect);
  }

  function queueScan() {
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

  new MutationObserver(queueScan).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["href"]
  });
})();

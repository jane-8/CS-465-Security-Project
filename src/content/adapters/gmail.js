(() => {
  // Gmail's rendered DOM is not a stable extension API; return no email context when the open message cannot be identified.
  // These selectors isolate the expanded message containing the clicked link.
  const MAIN_SELECTOR = '[role="main"]';
  const MESSAGE_BODY_SELECTOR = ".a3s";
  const MESSAGE_ROOT_SELECTOR = "[data-message-id], .adn";
  const EMAIL_ADDRESS_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

  function normalizeText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function getVisibleMain() {
    return [...document.querySelectorAll(MAIN_SELECTOR)].find((element) =>
      element.getClientRects().length > 0,
    ) || null;
  }

  function getMessageBody(anchor, main) {
    const body = anchor.closest(MESSAGE_BODY_SELECTOR);
    return body && main.contains(body) ? body : null;
  }

  function getMessageRoot(body) {
    // Message IDs are optional; Gmail's .adn container is the fallback boundary.
    return body.closest(MESSAGE_ROOT_SELECTOR) || body;
  }

  function getMessageText(body) {
    // Exclude extension-inserted controls so rescans never classify their labels as email content.
    const copy = body.cloneNode(true);
    copy.querySelectorAll("[data-email-link-warning-ui]").forEach((element) => element.remove());
    return normalizeText(copy.textContent);
  }

  function getSenderDetails(messageRoot) {
    const senderElements = [...messageRoot.querySelectorAll("[email]")];
    const senderElement = senderElements.find((element) =>
      element.classList.contains("gD") && element.getClientRects().length > 0,
    ) || senderElements.find((element) => element.getClientRects().length > 0);
    if (!senderElement) {
      return { sender: "Sender not available", senderEmail: "" };
    }

    const emailAttribute = normalizeText(senderElement.getAttribute("email"));
    const senderEmail = emailAttribute.match(EMAIL_ADDRESS_PATTERN)?.[0] || "";
    const senderName = normalizeText(
      senderElement.getAttribute("name") ||
      senderElement.getAttribute("title") ||
      senderElement.textContent,
    );
    const sender = senderEmail
      ? (senderName ? `${senderName} <${senderEmail}>` : senderEmail)
      : (senderName || "Sender not available");

    return { sender, senderEmail: senderEmail.toLowerCase() };
  }

  function getSubject(main) {
    // Gmail's visible subject heading is a best-effort value; its page structure can change.
    const subject = [
      ...main.querySelectorAll("h2.hP"),
      ...main.querySelectorAll('[role="heading"][aria-level="2"]'),
    ].find((element) =>
      element.getClientRects().length > 0 && normalizeText(element.textContent),
    );
    return normalizeText(subject?.textContent) || "Subject not available";
  }

  function getContext(anchor, scanCache) {
    // A link outside the visible message body (for example, Gmail's navigation) is out of scope.
    const main = getVisibleMain();
    if (!main || !main.contains(anchor)) return null;

    const body = getMessageBody(anchor, main);
    if (!body) return null;

    let messageContext = scanCache?.get(body);
    if (!messageContext) {
      const messageRoot = getMessageRoot(body);
      const messageText = getMessageText(body);
      if (!messageText) return null;

      const { sender, senderEmail } = getSenderDetails(messageRoot);
      const messageId = normalizeText(
        messageRoot.getAttribute("data-legacy-message-id") ||
        messageRoot.getAttribute("data-message-id"),
      );
      const threadRoot = messageRoot.closest("[data-legacy-thread-id], [data-thread-perm-id]");
      const threadId = normalizeText(
        threadRoot?.getAttribute("data-legacy-thread-id") ||
        threadRoot?.getAttribute("data-thread-perm-id"),
      );

      messageContext = {
        source: "gmail",
        messageId,
        threadId,
        sender,
        senderEmail,
        subject: getSubject(main),
        bodyText: messageText,
        excerpt: messageText.slice(0, 240),
      };
      scanCache?.set(body, messageContext);
    }

    return {
      ...messageContext,
      linkText: normalizeText(anchor.innerText || anchor.textContent),
      linkDestination: anchor.href,
    };
  }

  globalThis.EmailLinkWarningGmailAdapter = { getContext };
})();

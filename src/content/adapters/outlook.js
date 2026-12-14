(() => {
  // Outlook's rendered DOM is not a stable extension API; only return context for links inside a visible message body.
  // Semantic roles are used where possible because Outlook may change its internal class names.
  const MAIN_SELECTOR = '[role="main"]';
  const MESSAGE_BODY_SELECTOR = '[role="document"], [aria-label="Message body"]';
  const EMAIL_ADDRESS_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

  function normalizeText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function isVisible(element) {
    return Boolean(element?.getClientRects().length);
  }

  function getMessageText(body) {
    // Ignore extension UI so its warning copy does not become part of the next scan's email text.
    const copy = body.cloneNode(true);
    copy.querySelectorAll("[data-email-link-warning-ui]").forEach((element) => element.remove());
    return normalizeText(copy.textContent);
  }

  function getVisibleMain() {
    return [...document.querySelectorAll(MAIN_SELECTOR)].find(isVisible) || null;
  }

  function getMessageBody(anchor, main) {
    const body = anchor.closest(MESSAGE_BODY_SELECTOR);
    return body && main.contains(body) && isVisible(body) ? body : null;
  }

  function getMessageContainer(body) {
    // Prefer a message-like container so sender and subject lookups stay near this body.
    return body.closest('[data-itemid], [data-conversation-id], [role="article"]') || body.parentElement;
  }

  function getSenderCandidate(container, body) {
    return [...container.querySelectorAll("[email], [title], [aria-label]")].find((element) => {
      if (body.contains(element) || !isVisible(element)) return false;
      return ["email", "title", "aria-label"].some((attribute) =>
        EMAIL_ADDRESS_PATTERN.test(element.getAttribute(attribute) || ""),
      );
    }) || null;
  }

  function getSenderDetails(messageContainer, body) {
    const senderElement = getSenderCandidate(messageContainer, body);

    if (!senderElement) {
      return {
        sender: "Sender not available",
        senderEmail: "",
      };
    }

    const senderText = normalizeText(
      senderElement.getAttribute("email") ||
      senderElement.getAttribute("title") ||
      senderElement.getAttribute("aria-label") ||
      senderElement.textContent,
    );
    const senderEmail = senderText.match(EMAIL_ADDRESS_PATTERN)?.[0] || "";
    const senderName = senderText
      .replace(senderEmail, "")
      .replace(/[<>]/g, "")
      .replace(/^from\s*:?\s*/i, "")
      .trim();

    return {
      sender: senderEmail
        ? (senderName ? `${senderName} <${senderEmail}>` : senderEmail)
        : (senderName || "Sender not available"),
      senderEmail: senderEmail.toLowerCase(),
    };
  }

  function getSubject(messageContainer, body) {
    const headings = [...messageContainer.querySelectorAll('h1, h2, [role="heading"]')];
    const subject = headings.find((element) =>
      !body.contains(element) && isVisible(element) && normalizeText(element.textContent),
    );
    return normalizeText(subject?.textContent) || "Subject not available";
  }

  function getContext(anchor, scanCache) {
    // Only inspect a link when it belongs to the visible, currently opened message.
    const main = getVisibleMain();
    if (!main || !main.contains(anchor)) return null;

    const body = getMessageBody(anchor, main);
    if (!body) return null;

    let messageContext = scanCache?.get(body);
    if (!messageContext) {
      const messageText = getMessageText(body);
      if (!messageText) return null;

      const messageContainer = getMessageContainer(body);
      const { sender, senderEmail } = getSenderDetails(messageContainer, body);

      messageContext = {
        source: "outlook",
        messageId: normalizeText(messageContainer?.getAttribute("data-itemid")),
        threadId: normalizeText(messageContainer?.getAttribute("data-conversation-id")),
        sender,
        senderEmail,
        subject: getSubject(messageContainer, body),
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

  globalThis.EmailLinkWarningOutlookAdapter = { getContext };
})();

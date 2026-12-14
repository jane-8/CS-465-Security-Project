// Read message details from the project's made-up inbox, not from a real mail provider.
(() => {
  function getContext(anchor) {
    // The link must be inside a message card so inbox navigation links are ignored.
    const message = anchor.closest("[data-demo-email]");
    if (!message) return null;

    const senderEmail = (message.dataset.senderEmail || "").trim();
    const body = message.querySelector(".message-body");
    const bodyCopy = body?.cloneNode(true);
    bodyCopy?.querySelectorAll("[data-email-link-warning-ui]").forEach((element) => element.remove());
    const messageText = (bodyCopy?.textContent || "")
      .replace(/\s+/g, " ")
      .trim();

    return {
      source: "demo-inbox",
      sender: message.querySelector(".message-meta")?.textContent.replace(/^From\s*/, "").trim() || "Sender not available",
      senderEmail,
      subject: message.querySelector("#message-subject")?.textContent.trim() || "Subject not available",
      bodyText: messageText,
      excerpt: messageText.slice(0, 240),
      linkText: anchor.textContent.trim(),
      linkDestination: anchor.href,
    };
  }

  globalThis.EmailLinkWarningDemoInboxAdapter = { getContext };
})();

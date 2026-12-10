(() => {
  function getContext(anchor) {
    const message = anchor.closest("[data-demo-email]");
    if (!message) return null;

    const senderEmail = (message.dataset.senderEmail || "").trim();
    const messageText = (message.querySelector(".message-body")?.textContent || "")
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

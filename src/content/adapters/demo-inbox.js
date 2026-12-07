(() => {
  function getContext(anchor) {
    const message = anchor.closest("[data-demo-email]");
    if (!message) return null;

    const senderEmail = (message.dataset.senderEmail || "").trim().toLowerCase();
    const contactList = document.querySelector('meta[name="demo-known-contacts"]')?.content || "";
    const knownContacts = new Set(
      contactList.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean),
    );
    const messageText = (message.querySelector(".message-body")?.textContent || "")
      .replace(/\s+/g, " ")
      .trim();
    const reasons = [];

    const senderIsUnknown = senderEmail && !knownContacts.has(senderEmail);
    if (senderIsUnknown) {
      reasons.push("sender is not a known contact");

      const actionRequestPattern = /\b(?:please|you need to|you must|you should)\b.{0,50}\b(?:click|open|visit|check|verify|confirm|update|pay|send|transfer|reply|call|download|sign in|log in|enter|provide)\b/i;
      if (actionRequestPattern.test(messageText)) {
        reasons.push("message asks you to take an action");
      }
      if (/\b(?:act quickly|respond immediately|reply immediately|within \d+ hours?)\b/i.test(messageText)) {
        reasons.push("message asks you to act quickly");
      }
    }

    return {
      source: "demo-inbox",
      sender: message.querySelector(".message-meta")?.textContent.replace(/^From\s*/, "").trim() || "Sender not available",
      senderEmail,
      subject: message.querySelector("#message-subject")?.textContent.trim() || "Subject not available",
      excerpt: messageText.slice(0, 240),
      linkText: anchor.textContent.trim(),
      linkDestination: anchor.href,
      reasons,
    };
  }

  globalThis.EmailLinkWarningEmailContext = { getContext };
})();

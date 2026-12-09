(() => {
  const ACTION_REQUEST_PATTERN = /\b(?:please|you need to|you must|you should)\b.{0,50}\b(?:click|open|visit|check|verify|confirm|update|pay|send|transfer|reply|call|download|sign in|log in|enter|provide)\b/i;
  const URGENCY_PATTERN = /\b(?:act quickly|respond immediately|reply immediately|within \d+ hours?)\b/i;

  function getReasons(emailContext, settings) {
    if (!emailContext) return [];

    const senderEmail = String(emailContext.senderEmail || "").trim().toLowerCase();
    // If a provider cannot supply a sender address, avoid guessing whether it is recognized.
    if (!senderEmail) return [];

    const knownSenders = Array.isArray(settings?.knownSenders) ? settings.knownSenders : [];
    const senderIsKnown = knownSenders.some(
      (sender) => String(sender.email || "").trim().toLowerCase() === senderEmail,
    );
    if (senderIsKnown) return [];

    const reasons = ["sender is not a known contact"];
    const bodyText = String(emailContext.bodyText || emailContext.excerpt || "");
    if (ACTION_REQUEST_PATTERN.test(bodyText)) {
      reasons.push("message asks you to take an action");
    }
    if (URGENCY_PATTERN.test(bodyText)) {
      reasons.push("message asks you to act quickly");
    }
    return reasons;
  }

  globalThis.EmailLinkWarningEmailRules = { getReasons };
})();

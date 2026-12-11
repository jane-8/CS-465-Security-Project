(() => {
  // These are simple wording clues, not a classifier or proof that an email is malicious.
  const ACTION_REQUEST_PATTERN = /\b(?:please|you need to|you must|you should)\b.{0,50}\b(?:click|open|visit|check|verify|confirm|update|pay|send|transfer|reply|call|download|sign in|log in|enter|provide)\b/i;
  const URGENCY_PATTERN = /\b(?:act quickly|respond immediately|reply immediately|within \d+ hours?)\b/i;

  function getSummary(emailContext) {
    // Choose a simple prompt based on a few recognizable topics in the subject and body.
    const text = `${emailContext?.subject || ""} ${emailContext?.bodyText || emailContext?.excerpt || ""}`
      .toLowerCase();

    if (/\b(package|parcel|delivery|tracking)\b/.test(text)) {
      return "This message is about a package.";
    }
    if (/\b(invitation|invite|document|shared file|shared item)\b/.test(text)) {
      return "This message is about an invitation or shared item.";
    }
    if (/\b(pay|payment|invoice|bill)\b/.test(text)) {
      return "This message asks you to review a bill.";
    }
    if (/\b(sign in|log in|login|verify your account|account alert|account problem)\b/.test(text)) {
      return "This message asks you to sign in to fix an account problem.";
    }

    return "";
  }

  function getReasons(emailContext, settings) {
    if (!emailContext) return [];

    const senderEmail = String(emailContext.senderEmail || "").trim().toLowerCase();
    const knownSenders = Array.isArray(settings?.knownSenders) ? settings.knownSenders : [];
    const senderIsKnown = senderEmail && knownSenders.some(
      (sender) => String(sender.email || "").trim().toLowerCase() === senderEmail,
    );

    const reasons = [];
    // Sender recognition suppresses only the unfamiliar-sender clue; message wording is still checked.
    // Missing sender information is inconclusive, so do not label it unknown.
    if (senderEmail && !senderIsKnown) reasons.push("sender is not a known contact");
    const bodyText = String(emailContext.bodyText || emailContext.excerpt || "");
    if (ACTION_REQUEST_PATTERN.test(bodyText)) {
      reasons.push("message asks you to take an action");
    }
    if (URGENCY_PATTERN.test(bodyText)) {
      reasons.push("message asks you to act quickly");
    }
    return reasons;
  }

  globalThis.EmailLinkWarningEmailRules = { getSummary, getReasons };
})();

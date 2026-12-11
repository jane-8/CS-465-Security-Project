(() => {
  // These are simple wording clues, not a classifier or proof that an email is malicious.
  const ACTION_REQUEST_PATTERN = /\b(?:please|you need to|you must|you should)\b.{0,50}\b(?:click|open|visit|check|verify|confirm|update|pay|send|transfer|reply|call|download|sign in|log in|enter|provide)\b/i;
  const URGENCY_PATTERN = /\b(?:act quickly|respond immediately|reply immediately|within \d+ hours?)\b/i;

  function getSummary(emailContext) {
    // Choose a simple prompt based on a few recognizable topics in the subject and body.
    const text = `${emailContext?.subject || ""} ${emailContext?.bodyText || emailContext?.excerpt || ""}`
      .toLowerCase();

    if (/\b(package|parcel|delivery|tracking)\b/.test(text)) {
      if (/\b(check|track|view|open)\b.{0,45}\b(delivery|package|parcel|tracking|details)\b/.test(text)) {
        return "This email is about a package and asks you to check the delivery details.";
      }
      return "This email is about a package.";
    }
    if (/\b(invitation|invite|document|shared file|shared item)\b/.test(text)) {
      if (/\b(open|view|review|download)\b.{0,45}\b(invitation|invite|document|file|item)\b/.test(text)) {
        return "This email is about a shared item and asks you to open it.";
      }
      return "This email is about an invitation or shared item.";
    }
    if (/\b(pay|payment|invoice|bill)\b/.test(text)) {
      if (/\b(review|pay|check|open)\b.{0,45}\b(payment|invoice|bill|receipt)\b/.test(text)) {
        return "This email is about a bill and asks you to review it.";
      }
      return "This email is about a bill.";
    }
    if (/\b(sign in|log in|login|verify your account|account alert|account problem)\b/.test(text)) {
      return "This email is about an account and asks you to sign in.";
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

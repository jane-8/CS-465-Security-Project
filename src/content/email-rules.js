(() => {
  // These phrase patterns are explainable clues, not a classifier or proof that an email is malicious.
  const ACTION_VERBS = [
    "click", "open", "visit", "check", "verify", "confirm", "update", "pay",
    "send", "transfer", "reply", "call", "download", "sign in", "log in", "review",
    "complete", "enter", "provide", "share", "submit", "type", "upload", "change", "reset",
  ].join("|");
  const REQUEST_VERBS = [
    "enter", "provide", "share", "send", "reply with", "confirm", "verify",
    "submit", "type", "give", "tell", "upload", "supply", "return", "sign in",
    "log in", "request", "ask for",
  ].join("|");
  const SENSITIVE_TERMS = [
    "passwords?",
    "passcodes?",
    "usernames?",
    "(?:one[- ]time|verification|security|authentication|2fa|mfa) codes?",
    "two[- ]factor (?:authentication )?codes?",
    "recovery codes?",
    "(?:four|six|4|6)[- ]digit (?:verification |security )?codes?",
    "pins?",
    "social security(?: number)?",
    "ssn",
    "bank (?:account|details|information)",
    "(?:credit|debit) cards?",
    "card (?:number|details|information)",
    "routing numbers?",
    "account numbers?",
    "date of birth",
    "personal information",
    "financial information",
    "identity(?: details?)?",
  ].join("|");
  const ACCOUNT_PAYMENT_TERMS = [
    "account", "payment", "billing", "bill", "invoice", "subscription", "card",
  ].join("|");
  const ACCOUNT_PAYMENT_ACTIONS = [
    "sign in", "log in", "verify", "confirm", "update", "change", "reset", "pay", "review", "resolve", "restore", "check",
  ].join("|");
  const ACCOUNT_PAYMENT_ISSUE_PATTERN = new RegExp(
    String.raw`\b(?:${ACCOUNT_PAYMENT_TERMS})\b[^.!?]{0,40}\b(?:problem|issue|alert|unusual|suspicious|failed|declined|overdue|locked|suspended|on hold|needs? attention|action required)\b|\b(?:problem|issue|alert|unusual|suspicious|failed|declined|overdue|locked|suspended|on hold|needs? attention|action required)\b[^.!?]{0,40}\b(?:${ACCOUNT_PAYMENT_TERMS})\b`,
    "i",
  );
  const NEGATIONS = [
    "never", "no one", "nobody", "do not", "don't", "should not", "shouldn't", "must not", "mustn't", "will not", "won't",
  ].join("|");
  const ACTION_REQUEST_PATTERN = new RegExp(
    String.raw`\b(?:please|kindly|could you|would you|can you|you need to|you must|you should|we need you to|you are required to)\b[^.!?]{0,60}\b(?:${ACTION_VERBS})\b`,
    "i",
  );
  const DIRECT_ACTION_PATTERN = new RegExp(
    String.raw`(?:^|[:,]\s*)\b(?:${ACTION_VERBS})\b`,
    "i",
  );
  const SENSITIVE_INFO_REQUEST_PATTERN = new RegExp(
    String.raw`\b(?:${REQUEST_VERBS})\b[^.!?]{0,80}\b(?:${SENSITIVE_TERMS})\b|\b(?:${SENSITIVE_TERMS})\b[^.!?]{0,80}\b(?:${REQUEST_VERBS})\b`,
    "i",
  );
  const DIRECT_SENSITIVE_NEED_PATTERN = new RegExp(
    String.raw`\b(?:need|require)\s+(?:(?:your|the|a|an)\s+)?\b(?:${SENSITIVE_TERMS})\b`,
    "i",
  );
  const NEGATED_SENSITIVE_NEED_PATTERN = new RegExp(
    String.raw`\b(?:${NEGATIONS})\b[^.!?]{0,40}\b(?:need|require)\s+(?:(?:your|the|a|an)\s+)?\b(?:${SENSITIVE_TERMS})\b`,
    "i",
  );
  const NEGATED_SENSITIVE_REQUEST_PATTERN = new RegExp(
    String.raw`\b(?:${NEGATIONS})\b[^.!?]{0,60}\b(?:${REQUEST_VERBS})\b[^.!?]{0,80}\b(?:${SENSITIVE_TERMS})\b|\b(?:${SENSITIVE_TERMS})\b[^.!?]{0,60}\b(?:${NEGATIONS})\b[^.!?]{0,30}\b(?:be )?(?:entered|provided|shared|sent|submitted|typed|given|uploaded|supplied|returned)\b`,
    "i",
  );
  const ACCOUNT_PAYMENT_REQUEST_PATTERN = new RegExp(
    String.raw`\b(?:${ACCOUNT_PAYMENT_TERMS})\b[\s\S]{0,80}\b(?:${ACCOUNT_PAYMENT_ACTIONS})\b|\b(?:${ACCOUNT_PAYMENT_ACTIONS})\b[\s\S]{0,80}\b(?:${ACCOUNT_PAYMENT_TERMS})\b`,
    "i",
  );
  const URGENCY_PATTERN = /\b(?:act quickly|respond immediately|reply immediately|immediately|immediate action|right away|as soon as possible|asap|urgent(?:ly)?|within \d+\s+(?:hours?|days?)|last chance|final (?:notice|warning))\b/i;
  const DEADLINE_TIME = String.raw`(?:now|today|tomorrow|tonight|within \d+\s+(?:hours?|days?)|(?:by|before)\s+(?:today|tomorrow|tonight|(?:mon|tues|wednes|thurs|fri|satur|sun)day|(?:the )?end of (?:the )?(?:day|week)|[a-z]+ \d{1,2})|deadline)`;
  const ACTION_DEADLINE_PATTERN = new RegExp(
    String.raw`\b(?:${ACTION_VERBS})\b[^.!?]{0,50}\b(?:${DEADLINE_TIME})\b|\b(?:${DEADLINE_TIME})\b[^.!?]{0,50}\b(?:${ACTION_VERBS})\b|\b(?:expire|expires|expiring)\b[^.!?]{0,30}\b(?:today|tomorrow|soon|within \d+\s+(?:hours?|days?))\b`,
    "i",
  );
  const CONSEQUENCE_PATTERN = /\b(?:account|access|service|payment|subscription)\b[^.!?]{0,50}\b(?:lock(?:ed)?|suspend(?:ed|sion)|disable[sd]?|clos(?:ed|e)|terminat(?:ed|ion)|block(?:ed)?|remov(?:ed|al)|expir(?:e|es|ed|ing|ation))\b/i;

  function splitSentences(text) {
    return String(text || "").split(/[.!?;\n]+/).map((sentence) => sentence.trim()).filter(Boolean);
  }

  function hasActionRequest(text) {
    return ACTION_REQUEST_PATTERN.test(text) ||
      splitSentences(text).some((sentence) => DIRECT_ACTION_PATTERN.test(sentence));
  }

  function asksForSensitiveInformation(text) {
    return splitSentences(text).some((sentence) =>
      (
        SENSITIVE_INFO_REQUEST_PATTERN.test(sentence) ||
        DIRECT_SENSITIVE_NEED_PATTERN.test(sentence)
      ) &&
      !NEGATED_SENSITIVE_REQUEST_PATTERN.test(sentence) &&
      !NEGATED_SENSITIVE_NEED_PATTERN.test(sentence),
    );
  }

  function asksForAccountPaymentAction(text) {
    const sentences = splitSentences(text);
    return sentences.some((sentence, index) => {
      const nextSentence = sentences[index + 1] || "";
      const nearbyText = [sentence, nextSentence].join(". ");
      const requestAppearsWithAccount = ACCOUNT_PAYMENT_REQUEST_PATTERN.test(sentence) &&
        hasActionRequest(sentence);
      // A separate follow-up action counts only when the nearby sentence describes an account/payment problem.
      const problemFollowedByAction = ACCOUNT_PAYMENT_ISSUE_PATTERN.test(sentence) &&
        ACCOUNT_PAYMENT_REQUEST_PATTERN.test(nearbyText) &&
        hasActionRequest(nearbyText);
      return requestAppearsWithAccount || problemFollowedByAction;
    });
  }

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
    if (/\b(sign[- ]in|log[- ]in|login|verify your account|account alert|account problem|unusual sign[- ]in)\b/.test(text)) {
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

    // Include the subject so short action or deadline wording there is not missed.
    const messageText = `${emailContext.subject || ""}. ${emailContext.bodyText || emailContext.excerpt || ""}`;
    const sentences = splitSentences(messageText);
    const sensitiveRequest = asksForSensitiveInformation(messageText);
    const accountPaymentAction = asksForAccountPaymentAction(messageText);
    if (sensitiveRequest) {
      reasons.push("message asks for sensitive information");
    }
    if (accountPaymentAction) {
      reasons.push("message asks you to take action about an account or payment");
    }
    if (
      !sensitiveRequest &&
      !accountPaymentAction &&
      sentences.some((sentence) => hasActionRequest(sentence))
    ) {
      reasons.push("message asks you to take an action");
    }
    if (
      URGENCY_PATTERN.test(messageText) ||
      ACTION_DEADLINE_PATTERN.test(messageText) ||
      CONSEQUENCE_PATTERN.test(messageText)
    ) {
      reasons.push("message asks you to act quickly");
    }
    return reasons;
  }

  globalThis.EmailLinkWarningEmailRules = { getSummary, getReasons };
})();

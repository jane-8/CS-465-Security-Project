(() => {
  // Copy translates internal rule IDs into the short explanations shown to the parent.
  const REASON_COPY = {
    "not using HTTPS": "This link does not use a secure web connection.",
    "contains login information": "This link contains extra sign-in details.",
    "uses an internationalized domain name":
      "The website address uses characters that can resemble other letters.",
    "uses an IP address instead of a domain name":
      "This link goes to a numeric web address.",
    "displayed address does not match destination":
      "The link text and the website address do not match.",
    "link includes another website address":
      "The link address includes another website address and may redirect there.",
    "uses a known link shortener":
      "This link uses a service that shortens web addresses.",
    "displayed address is malformed":
      "The address shown in the email could not be read clearly.",
    "uses an unexpected link type":
      "This link uses an unexpected type of address.",
    "destination could not be read":
      "The destination could not be read clearly.",
    "sender is not a known contact":
      "This sender isn't in your known contacts.",
    "message asks for sensitive information":
      "The message asks you to enter or share sign-in or personal information.",
    "message asks you to take action about an account or payment":
      "The message asks you to act on an account or payment.",
    "message asks you to take an action":
      "The message asks you to take an action.",
    "message asks you to act quickly":
      "The message puts pressure on you to act soon or warns what may happen if you wait.",
  };
  const REASON_INFO = {
    "not using HTTPS":
      "HTTPS is the secure connection indicator in a web address. Without it, information sent to the site may not be protected. HTTPS alone does not guarantee a site is trustworthy.",
    "contains login information":
      "This address has extra sign-in information before the website name, which can make the destination confusing.",
    "uses an internationalized domain name":
      "Some website names use letters from different alphabets. They can look similar to familiar letters while leading to a different site.",
    "uses an IP address instead of a domain name":
      "An IP address is a number that identifies a computer on the internet. It can be harder to recognize than a website name.",
    "displayed address does not match destination":
      "The address shown in the message and the website that opens are different.",
    "link includes another website address":
      "The link contains a URL parameter with another website's address. Some email tracking and security services use redirects legitimately. This check does not follow the link or confirm the final page.",
    "uses a known link shortener":
      "Short links can be legitimate, but their address does not show the final destination. This prototype recognizes only a small list of shortening services and does not expand or check the link. This clue alone does not mean the link is unsafe.",
    "displayed address is malformed":
      "The visible text looks like a website address, but it could not be read clearly.",
    "uses an unexpected link type":
      "This link does not use a standard web address, so the prototype cannot clearly explain where it goes.",
    "destination could not be read":
      "The extension could not read the link destination to check it.",
    "sender is not a known contact":
      "In this demo, this sender is not on the known-contact list. An unfamiliar sender is not necessarily unsafe.",
    "message asks for sensitive information":
      "Passwords, sign-in codes, and financial or identity details can give someone access to accounts. This clue looks for a request near those details, but it cannot tell whether the request is legitimate.",
    "message asks you to take action about an account or payment":
      "A sign-in, account, or payment request can be legitimate. Check through a website or phone number you already trust instead of using the email link.",
    "message asks you to take an action":
      "The message asks you to do something, such as check details. Requests can be normal, but may deserve a second look when the sender is unfamiliar.",
    "message asks you to act quickly":
      "A deadline or warning about what might happen can pressure people to act quickly. It does not prove a message is unsafe.",
  };
  const REASON_GUIDANCE = {
    "not using HTTPS":
      "The connection is not marked secure. Check with {trustedPerson} before entering details.",
    "contains login information":
      "Extra sign-in text can make the real website harder to recognize. You can ask for help checking it.",
    "uses an internationalized domain name":
      "Some letters may look familiar but lead to a different website. It may help to check with {trustedPerson}.",
    "uses an IP address instead of a domain name":
      "A number instead of a familiar website name can be hard to recognize. You can ask {trustedPerson} to check it.",
    "displayed address does not match destination":
      "The words shown and the website it opens are different. Check before opening it.",
    "link includes another website address":
      "This link may lead to another website. You can ask {trustedPerson} to check it.",
    "uses a known link shortener":
      "This short link hides its final destination. It may help to check before opening it.",
    "displayed address is malformed":
      "The address shown in the message is unclear. You can go back or ask for help checking it.",
    "uses an unexpected link type":
      "This is not a regular website address. You can go back and ask {trustedPerson}.",
    "destination could not be read":
      "I couldn't read this website address clearly. It may help to ask {trustedPerson}.",
    "sender is not a known contact":
      "It might be worth asking {trustedPerson} to check before you reply.",
    "message asks for sensitive information":
      "Pause before entering or sending these details. Ask {trustedPerson} to check it with you.",
    "message asks you to take action about an account or payment":
      "Pause before signing in or paying. You can ask {trustedPerson} to check it with you.",
    "message asks you to take an action":
      "The email asks you to do something. You can pause and check before acting.",
    "message asks you to act quickly":
      "You can take your time. Ask {trustedPerson} to check before responding.",
  };
  const REASON_PRIORITY = [
    "message asks for sensitive information",
    "message asks you to take action about an account or payment",
    "message asks you to act quickly",
    "message asks you to take an action",
    "sender is not a known contact",
    "displayed address does not match destination",
    "link includes another website address",
    "contains login information",
    "uses an IP address instead of a domain name",
    "uses an internationalized domain name",
    "uses an unexpected link type",
    "uses a known link shortener",
    "not using HTTPS",
    "displayed address is malformed",
    "destination could not be read",
  ];
  let tooltipNumber = 0;

  // Construct reason text with DOM APIs so email content is never interpreted as markup.
  function createReasonContent(reasonCode, trustedPerson) {
    const reasonRow = document.createElement("div");
    reasonRow.className = "email-link-warning-reason-item";

    const reasonCopy = document.createElement("div");
    reasonCopy.className = "email-link-warning-reason-copy";
    const text = document.createElement("span");
    text.className = "email-link-warning-reason-text";
    text.textContent = REASON_COPY[reasonCode] || reasonCode;
    const guidance = document.createElement("p");
    guidance.className = "email-link-warning-reason-guidance";
    guidance.textContent = (
      REASON_GUIDANCE[reasonCode] ||
      "You can pause and ask {trustedPerson} to check."
    ).replaceAll("{trustedPerson}", trustedPerson || "someone you trust");
    reasonCopy.append(text, guidance);

    const info = document.createElement("span");
    info.className = "email-link-warning-info";

    const tooltipId = `email-link-warning-tooltip-${++tooltipNumber}`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "email-link-warning-info-button";
    button.setAttribute("aria-label", `More information: ${text.textContent}`);
    button.setAttribute("aria-describedby", tooltipId);

    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "i";
    button.append(icon);

    const tooltip = document.createElement("span");
    tooltip.id = tooltipId;
    tooltip.className = "email-link-warning-tooltip";
    tooltip.setAttribute("role", "tooltip");
    tooltip.textContent =
      REASON_INFO[reasonCode] ||
      "This is one of the clues checked by the prototype. It does not prove that a message is unsafe.";

    info.append(button, tooltip);
    reasonRow.append(reasonCopy, info);
    return reasonRow;
  }

  function getCopy(reasonCode) {
    return REASON_COPY[reasonCode] || reasonCode;
  }

  function orderReasons(reasons) {
    return [...new Set(reasons)].sort((a, b) => {
      const priorityA = REASON_PRIORITY.indexOf(a);
      const priorityB = REASON_PRIORITY.indexOf(b);
      return (
        (priorityA === -1 ? REASON_PRIORITY.length : priorityA) -
        (priorityB === -1 ? REASON_PRIORITY.length : priorityB)
      );
    });
  }

  globalThis.EmailLinkWarningReasons = {
    createReasonContent,
    getCopy,
    orderReasons,
  };
})();

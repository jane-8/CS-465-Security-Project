// These fictional messages exercise the extension's different warning clues safely.
const messages = {
  package: {
    subject: "Your package is delayed",
    sender: "Northstar Parcel <updates@northstar-parcel.example>",
    senderEmail: "updates@northstar-parcel.example",
    paragraphs: [
      "Hello,",
      "Your package is delayed. Please act quickly and check the delivery details.",
      "Thank you, Northstar Parcel"
    ],
    link: {
      text: "https://northstar-parcel.example/track",
      href: "http://127.0.0.1:8000/"
    }
  },
  garden: {
    subject: "Saturday's planting day",
    sender: "Riverside Garden Club <hello@garden-club.example>",
    senderEmail: "hello@garden-club.example",
    paragraphs: [
      "Hello,",
      "We will meet at the community garden at 10 a.m. Saturday. Bring gloves if you have them.",
      "We hope you can join us!"
    ],
    link: {
      text: "View the garden schedule",
      href: "https://example.com/"
    }
  },
  receipt: {
    subject: "Lunch receipt",
    sender: "Morgan Lee <morgan@example.test>",
    senderEmail: "morgan@example.test",
    paragraphs: [
      "Hi,",
      "Here's the receipt from lunch today. Thanks for meeting up.",
      "Morgan"
    ],
    link: {
      text: "Open the lunch receipt",
      href: "https://example.org/"
    }
  },
  "garden-mismatch": {
    subject: "Updated garden schedule",
    sender: "Riverside Garden Club <hello@garden-club.example>",
    senderEmail: "hello@garden-club.example",
    paragraphs: [
      "Hello,",
      "Here is the updated schedule for Saturday.",
      "Riverside Garden Club"
    ],
    link: {
      text: "https://garden-club.example/schedule",
      href: "http://127.0.0.1:8000/"
    }
  },
  "receipt-ip": {
    subject: "Shared receipt file",
    sender: "Morgan Lee <morgan@example.test>",
    senderEmail: "morgan@example.test",
    paragraphs: [
      "Hi,",
      "I put the receipt here for you.",
      "Morgan"
    ],
    link: {
      text: "Open the receipt file",
      href: "http://127.0.0.1:8000/"
    }
  },
  "document-login": {
    subject: "Shared garden document",
    sender: "Riverside Garden Club <hello@garden-club.example>",
    senderEmail: "hello@garden-club.example",
    paragraphs: [
      "Hello,",
      "Here is the shared garden document.",
      "Riverside Garden Club"
    ],
    link: {
      text: "Open the garden document",
      href: "http://demo-user@127.0.0.1:8000/"
    }
  },
  shortener: {
    subject: "Garden photo album",
    sender: "Riverside Garden Club <hello@garden-club.example>",
    senderEmail: "hello@garden-club.example",
    paragraphs: [
      "Hello,",
      "Here are the photos from Saturday's garden event.",
      "This sample safely simulates a bit.ly-style shortened link. It stays on this local demo page.",
      "Riverside Garden Club"
    ],
    link: {
      text: "Open the photo album",
      href: "http://127.0.0.1:8000/?demo=shortener",
      demoShortenerHost: "bit.ly"
    }
  },
  redirect: {
    subject: "Shared membership page",
    sender: "Morgan Lee <morgan@example.test>",
    senderEmail: "morgan@example.test",
    paragraphs: [
      "Hi,",
      "Here is the membership page I mentioned.",
      "This local sample includes an external website address in a redirect-style parameter, but the demo server does not redirect you there.",
      "Morgan"
    ],
    link: {
      text: "Open the membership page",
      href: "http://127.0.0.1:8000/?continue=https%3A%2F%2Fexample.test%2Fmembership"
    }
  },
  "account-alert": {
    subject: "Please review an account alert",
    sender: "Pine Valley Account Center <alerts@pine-valley-account.example>",
    senderEmail: "alerts@pine-valley-account.example",
    paragraphs: [
      "Hello,",
      "We noticed a problem with your account. Please sign in to review the alert.",
      "Please respond immediately to keep your account active.",
      "Pine Valley Account Center"
    ],
    link: {
      text: "Sign in to review your account",
      href: "http://127.0.0.1:8000/?demo=account-alert"
    }
  },
  "credential-request": {
    subject: "Unusual sign-in attempt",
    sender: "Pine Valley Account Center <alerts@pine-valley-account.example>",
    senderEmail: "alerts@pine-valley-account.example",
    paragraphs: [
      "Hello,",
      "We noticed an unusual sign-in attempt for your account. Please sign in using the link and enter your password and six-digit security code.",
      "Your account will be suspended if you do not complete this immediately.",
      "Pine Valley Account Center"
    ],
    link: {
      text: "Review the account alert",
      href: "http://127.0.0.1:8000/?demo=credential-request"
    }
  },
  "family-invitation": {
    subject: "You're invited to the family picnic",
    sender: "Morgan Lee <morgan@example.test>",
    senderEmail: "morgan@example.test",
    paragraphs: [
      "Hi,",
      "I sent you an invitation to the family picnic. Please sign in to see the details.",
      "Hope you can come!",
      "Morgan"
    ],
    link: {
      text: "https://events.example.test/invitation",
      href: "http://127.0.0.1:8000/?demo=family-invitation"
    }
  },
  "utility-payment": {
    subject: "A bill needs your attention",
    sender: "Maple Utility Billing <billing@maple-utility.example>",
    senderEmail: "billing@maple-utility.example",
    paragraphs: [
      "Hello,",
      "Our records show an unpaid bill. You need to pay today to avoid a late fee.",
      "Please review the payment details.",
      "Maple Utility Billing"
    ],
    link: {
      text: "Review payment details",
      href: "http://127.0.0.1:8000/?demo=utility-payment"
    }
  },
  "two-links": {
    subject: "Two links from the picnic",
    sender: "Morgan Lee <morgan@example.test>",
    senderEmail: "morgan@example.test",
    paragraphs: [
      "Hi,",
      "Here are the picnic details and the photos I mentioned.",
      "Morgan"
    ],
    links: [
      { text: "Open the picnic details", href: "http://127.0.0.1:8000/?demo=picnic-details" },
      { text: "View the picnic photos", href: "http://127.0.0.1:8000/?demo=picnic-photos" }
    ]
  },
  "mixed-links": {
    subject: "Picnic plans and photos",
    sender: "Morgan Lee",
    // Leave the sender address unavailable so this sample demonstrates link-specific findings only.
    senderEmail: "",
    paragraphs: [
      "Hi,",
      "Here are the schedule and other links from our picnic conversation.",
      "Morgan"
    ],
    links: [
      { text: "Open the picnic photo page", href: "http://127.0.0.1:8000/?demo=mixed-photo-page" },
      { text: "View the picnic schedule", href: "https://picnic.example.test/schedule" },
      { text: "See the event details", href: "http://127.0.0.1:8000/?continue=https%3A%2F%2Fevent.example.test%2Fdetails" }
    ]
  }
};

const subject = document.querySelector("#message-subject");
const meta = document.querySelector("#message-meta");
const body = document.querySelector("#message-body");
const reader = document.querySelector(".message-reader");
const demoPersonSelect = document.querySelector("#demo-person-select");
const trustedReplyBanner = document.querySelector("#trusted-reply-banner");
const trustedReplyTitle = document.querySelector("#trusted-reply-title");
const trustedReplyContext = document.querySelector("#trusted-reply-context");
const trustedReplyMessage = document.querySelector("#trusted-reply-message");
let currentMessageId = "package";
let dismissedSuggestionId = "";

function renderTrustedReplyBanner() {
  const selectedDemoPerson = demoPersonSelect.value;
  const reply = EmailWarningDemoQueue.read()
    .filter((request) =>
      request.reviewedAt &&
      String(request.reviewSuggestion || "").trim() &&
      (request.demoPersonaName || "") === selectedDemoPerson,
    )
    .filter((request) =>
      request.demoMessageId === currentMessageId ||
      (!request.demoMessageId && request.fields?.Subject === messages[currentMessageId]?.subject),
    )
    .sort((first, second) => new Date(second.reviewedAt) - new Date(first.reviewedAt))[0];

  if (!reply || reply.id === dismissedSuggestionId) {
    trustedReplyBanner.hidden = true;
    return;
  }

  trustedReplyTitle.textContent = `Message from ${reply.trustedPerson || "your trusted person"}`;
  trustedReplyContext.textContent = `About: ${messages[currentMessageId].subject}`;
  trustedReplyMessage.textContent = reply.reviewSuggestion;
  trustedReplyBanner.hidden = false;
}

demoPersonSelect.addEventListener("change", () => {
  dismissedSuggestionId = "";
  renderTrustedReplyBanner();
});
window.addEventListener("storage", (event) => {
  if (event.key === EmailWarningDemoQueue.STORAGE_KEY) renderTrustedReplyBanner();
});
document.querySelector("#dismiss-trusted-reply").addEventListener("click", () => {
  const currentReply = EmailWarningDemoQueue.read().find((request) =>
    request.reviewedAt &&
    String(request.reviewSuggestion || "").trim() &&
    (request.demoPersonaName || "") === demoPersonSelect.value &&
    (request.demoMessageId === currentMessageId ||
      (!request.demoMessageId && request.fields?.Subject === messages[currentMessageId]?.subject)),
  );
  dismissedSuggestionId = currentReply?.id || "";
  renderTrustedReplyBanner();
});

// The extension dispatches this event only in demo mode; save its selected fields locally.
window.addEventListener("email-link-warning-demo-review", (event) => {
  try {
    const request = JSON.parse(event.detail);
    request.demoPersonaName = demoPersonSelect.value;
    request.demoMessageId = currentMessageId;
    EmailWarningDemoQueue.add(request);
    renderTrustedReplyBanner();
  } catch {
    console.error("The demo review request could not be saved.");
  }
});

document.querySelector("#open-trusted-portal").addEventListener("click", () => {
  window.open("trusted-portal.html", "_blank", "noopener,noreferrer");
});

function openMessage(id) {
  // Render sample content as text and create the link as a DOM node.
  const message = messages[id];
  currentMessageId = id;
  dismissedSuggestionId = "";
  renderTrustedReplyBanner();
  subject.textContent = message.subject;
  meta.textContent = `From ${message.sender}`;
  reader.dataset.senderEmail = message.senderEmail;
  body.replaceChildren();

  message.paragraphs.forEach((text) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    body.append(paragraph);
  });

  const messageLinks = message.links || (message.link ? [message.link] : []);
  messageLinks.forEach((linkDetails) => {
    const paragraph = document.createElement("p");
    const link = document.createElement("a");
    link.className = "demo-link";
    link.href = linkDetails.href;
    link.target = "_blank";
    link.rel = "noopener";
    if (linkDetails.demoShortenerHost) {
      link.dataset.demoShortenerHost = linkDetails.demoShortenerHost;
    }
    link.textContent = linkDetails.text;
    paragraph.append(link);
    body.append(paragraph);
  });

  document.querySelectorAll("[data-message]").forEach((button) => {
    button.setAttribute("aria-current", String(button.dataset.message === id));
  });
}

document.querySelectorAll("[data-message]").forEach((button) => {
  button.addEventListener("click", () => openMessage(button.dataset.message));
});

renderTrustedReplyBanner();


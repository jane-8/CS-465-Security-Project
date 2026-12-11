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
    "message asks you to take an action":
      "The message asks you to take an action.",
    "message asks you to act quickly": "The message asks you to act quickly.",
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
    "message asks you to take an action":
      "The message asks you to do something, such as check details. Requests can be normal, but may deserve a second look when the sender is unfamiliar.",
    "message asks you to act quickly":
      "Pressure to act quickly can make it harder to pause and check. Urgency alone does not prove a message is unsafe.",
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
    "message asks you to take an action":
      "The email asks you to do something. You can pause and check before acting.",
    "message asks you to act quickly":
      "You can take your time and check before responding.",
  };
  const REASON_PRIORITY = [
    "message asks you to take an action",
    "message asks you to act quickly",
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

  function createDestinationPreview(anchor) {
    const preview = document.createElement("section");
    preview.className = "email-link-warning-destination";
    preview.setAttribute(
      "aria-labelledby",
      "email-link-warning-destination-title",
    );

    const title = document.createElement("h3");
    title.id = "email-link-warning-destination-title";
    title.textContent = "Website in this link";

    // Show the first host in the clicked URL; the extension does not follow redirects.
    let destinationText = "The website address could not be read.";
    try {
      const destination = new URL(anchor.href, document.baseURI);
      if (
        destination.protocol === "http:" ||
        destination.protocol === "https:"
      ) {
        destinationText = destination.host || destination.hostname;
      } else {
        destinationText = "This link does not go to a standard website.";
      }
    } catch {
      // Keep a plain-language fallback when the link has no readable destination.
    }

    const address = document.createElement("p");
    address.id = "email-link-warning-destination-address";
    address.className = "email-link-warning-destination-address";
    address.textContent = destinationText;

    const note = document.createElement("p");
    note.className = "email-link-warning-destination-note";
    note.textContent = "A short link or redirect may open another website.";

    preview.append(title, address, note);
    return preview;
  }

  function isWebDestination(anchor) {
    // Only offer a continue button for ordinary web links, not script or custom schemes.
    try {
      const destination = new URL(anchor.href, document.baseURI);
      return (
        destination.protocol === "http:" || destination.protocol === "https:"
      );
    } catch {
      return false;
    }
  }

  function createActionOption(button, explanation, explanationId) {
    const option = document.createElement("div");
    option.className = "email-link-warning-action-option";

    const helpText = document.createElement("p");
    helpText.className = "email-link-warning-action-explanation";
    helpText.id = explanationId;
    helpText.textContent = explanation;
    button.setAttribute("aria-describedby", explanationId);

    option.append(button, helpText);
    return option;
  }

  // Draw the small bunny from bundled vector shapes so it has no external image dependency.
  function createDemoBunnyAvatar(className = "email-link-warning-demo-bunny") {
    const bunny = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    bunny.classList.add(className);
    bunny.setAttribute("viewBox", "0 0 76 88");
    bunny.setAttribute("aria-hidden", "true");
    bunny.setAttribute("focusable", "false");

    const svgShape = (tag, attributes) => {
      const shape = document.createElementNS("http://www.w3.org/2000/svg", tag);
      Object.entries(attributes).forEach(([name, value]) =>
        shape.setAttribute(name, value),
      );
      return shape;
    };
    bunny.append(
      svgShape("ellipse", {
        cx: "25",
        cy: "22",
        rx: "9",
        ry: "21",
        fill: "#fffdfd",
        stroke: "#87556a",
        "stroke-width": "2",
        transform: "rotate(-9 25 22)",
      }),
      svgShape("ellipse", {
        cx: "51",
        cy: "21",
        rx: "9",
        ry: "21",
        fill: "#fffdfd",
        stroke: "#87556a",
        "stroke-width": "2",
        transform: "rotate(9 51 21)",
      }),
      svgShape("ellipse", {
        cx: "25",
        cy: "22",
        rx: "4",
        ry: "13",
        fill: "#ec9eb7",
        transform: "rotate(-9 25 22)",
      }),
      svgShape("ellipse", {
        cx: "51",
        cy: "21",
        rx: "4",
        ry: "13",
        fill: "#ec9eb7",
        transform: "rotate(9 51 21)",
      }),
      svgShape("ellipse", {
        cx: "38",
        cy: "67",
        rx: "22",
        ry: "17",
        fill: "#fffdfd",
        stroke: "#87556a",
        "stroke-width": "2",
      }),
      svgShape("circle", {
        cx: "38",
        cy: "43",
        r: "23",
        fill: "#fffdfd",
        stroke: "#87556a",
        "stroke-width": "2",
      }),
      svgShape("ellipse", {
        cx: "25",
        cy: "80",
        rx: "10",
        ry: "5",
        fill: "#fffdfd",
        stroke: "#87556a",
        "stroke-width": "2",
      }),
      svgShape("ellipse", {
        cx: "51",
        cy: "80",
        rx: "10",
        ry: "5",
        fill: "#fffdfd",
        stroke: "#87556a",
        "stroke-width": "2",
      }),
      svgShape("circle", { cx: "30", cy: "42", r: "2.5", fill: "#49363e" }),
      svgShape("circle", { cx: "46", cy: "42", r: "2.5", fill: "#49363e" }),
      svgShape("ellipse", {
        cx: "38",
        cy: "49",
        rx: "3",
        ry: "2",
        fill: "#bd5f7d",
      }),
      svgShape("circle", { cx: "22", cy: "51", r: "4", fill: "#f4c2d0" }),
      svgShape("circle", { cx: "54", cy: "51", r: "4", fill: "#f4c2d0" }),
      svgShape("path", {
        d: "M38 51 Q35 56 32 53 M38 51 Q41 56 44 53",
        fill: "none",
        stroke: "#87556a",
        "stroke-width": "1.5",
        "stroke-linecap": "round",
      }),
    );
    return bunny;
  }

  // Add a demo-only, keyboard-accessible mascot button beside the suspicious link.
  function addDemoBunnyNudge(anchor, onSelect) {
    const demoMessage = anchor.closest("[data-demo-email]");
    if (
      !demoMessage ||
      demoMessage.querySelector(".email-link-warning-demo-nudge")
    )
      return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "email-link-warning-demo-nudge";
    button.setAttribute(
      "aria-label",
      "Bunny says this link may need a closer look. Select to check it together.",
    );

    const bunny = createDemoBunnyAvatar();

    const bubble = document.createElement("span");
    bubble.className = "email-link-warning-demo-bubble";
    const message = document.createElement("span");
    message.className = "email-link-warning-demo-nudge-copy";
    message.textContent = "Oh! This link may need a closer look.";
    const action = document.createElement("span");
    action.className = "email-link-warning-demo-nudge-action";
    action.textContent = "Let's check it together";
    bubble.append(message, action);

    button.append(bunny, bubble);
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onSelect();
    });

    const linkBlock = anchor.closest("p") || anchor;
    linkBlock.insertAdjacentElement("afterend", button);
  }

  // Show the main alert and trusted-help sentence as separate bunny speech bubbles in the fake inbox.
  function createDemoBunnyMessage(
    anchor,
    messageBubble,
    supportBubble,
    dialog,
  ) {
    if (!anchor.closest("[data-demo-email]")) return null;

    const companion = document.createElement("div");
    companion.className = "email-link-warning-demo-companion";
    const bunny = createDemoBunnyAvatar(
      "email-link-warning-demo-companion-bunny",
    );
    messageBubble.classList.add("email-link-warning-demo-companion-bubble");
    supportBubble.className =
      "email-link-warning-demo-companion-bubble email-link-warning-demo-support-bubble";

    const bubbleStack = document.createElement("div");
    bubbleStack.className = "email-link-warning-demo-bubble-stack";
    bubbleStack.append(messageBubble, supportBubble);
    companion.append(bunny, bubbleStack);
    dialog.setAttribute(
      "aria-describedby",
      "email-link-warning-email-subject email-link-warning-description email-link-warning-support",
    );
    return companion;
  }

  function getShareFieldOptions(
    reviewRequest,
    reasons = reviewRequest.reasons,
  ) {
    // One shared list keeps the preview checkboxes and saved request fields in sync.
    return [
      ["sender", "Sender", reviewRequest.sender],
      ["subject", "Subject", reviewRequest.subject],
      ["excerpt", "Message excerpt", reviewRequest.excerpt],
      [
        "link",
        "Link shown and destination",
        `${reviewRequest.linkText}\n${reviewRequest.linkDestination}`,
      ],
      [
        "reasons",
        "Reasons for concern",
        reasons.map((code) => REASON_COPY[code] || code).join("\n"),
      ],
    ];
  }

  function dispatchReviewRequest(reviewRequest, selectedFields) {
    // This event is consumed by the local fake inbox; live Gmail/Outlook requests are not sent.
    window.dispatchEvent(
      new CustomEvent("email-link-warning-demo-review", {
        detail: JSON.stringify({
          parentName: reviewRequest.parentName,
          trustedPerson: reviewRequest.trustedPerson,
          createdAt: new Date().toISOString(),
          fields: selectedFields,
        }),
      }),
    );
  }

  function getConfiguredShareFields(reviewRequest) {
    return Object.fromEntries(
      getShareFieldOptions(reviewRequest)
        .filter(([key]) => reviewRequest.shareDefaults?.[key] !== false)
        .map(([, label, value]) => [label, value || "Not available"]),
    );
  }

  function showPauseScreen(
    anchor,
    reasons,
    onContinue,
    reviewRequest,
    summary,
    emailSubject,
  ) {
    // Present clues in the product's chosen order rather than rule-discovery order.
    const orderedReasons = [...new Set(reasons)].sort((a, b) => {
      const priorityA = REASON_PRIORITY.indexOf(a);
      const priorityB = REASON_PRIORITY.indexOf(b);
      return (
        (priorityA === -1 ? REASON_PRIORITY.length : priorityA) -
        (priorityB === -1 ? REASON_PRIORITY.length : priorityB)
      );
    });

    const overlay = document.createElement("div");
    overlay.className = "email-link-warning-overlay";

    let dialog = document.createElement("section");
    dialog.className = "email-link-warning-dialog";
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "email-link-warning-title");
    dialog.setAttribute(
      "aria-describedby",
      "email-link-warning-email-subject email-link-warning-description",
    );
    dialog.tabIndex = -1;

    const title = document.createElement("h2");
    title.id = "email-link-warning-title";
    title.className = "email-link-warning-title";
    title.textContent = "Hi! Let's pause before opening this link.";

    const emailSubjectLine = document.createElement("p");
    emailSubjectLine.id = "email-link-warning-email-subject";
    emailSubjectLine.className = "email-link-warning-email-subject";
    emailSubjectLine.textContent = emailSubject
      ? `Email: ${emailSubject}`
      : "Email details are not available.";

    const description = document.createElement("p");
    description.id = "email-link-warning-description";
    description.className = "email-link-warning-context-banner";
    const trustedPersonName = reviewRequest?.canSubmitRequest
      ? reviewRequest.trustedPerson
      : "";
    description.textContent =
      summary || "This email or link has a detail worth checking.";

    const supportBubble = document.createElement("p");
    supportBubble.id = "email-link-warning-support";
    supportBubble.textContent = trustedPersonName
      ? `Were you expecting this email? If you're not sure, ask ${trustedPersonName} to check it with you.`
      : "Were you expecting this email? If you're not sure, ask someone you trust to check it with you.";

    const moreDetails = document.createElement("details");
    moreDetails.className = "email-link-warning-details";
    const detailsSummary = document.createElement("summary");
    detailsSummary.id = "email-link-warning-details-summary";
    detailsSummary.textContent = "Why was this link flagged?";
    const reasonList = document.createElement("ul");
    orderedReasons.forEach((item) => {
      const listItem = document.createElement("li");
      listItem.append(createReasonContent(item, trustedPersonName));
      reasonList.append(listItem);
    });
    moreDetails.append(
      detailsSummary,
      reasonList,
      createDestinationPreview(anchor),
    );

    const actions = document.createElement("div");
    actions.className = "email-link-warning-actions";

    const goBack = document.createElement("button");
    goBack.type = "button";
    goBack.className = reviewRequest?.canSubmitRequest
      ? "email-link-warning-back"
      : "email-link-warning-primary";
    goBack.textContent = "Go back to the email";
    const goBackOption = createActionOption(
      goBack,
      "Return to the email without opening this link.",
      "email-link-warning-back-explanation",
    );

    let askTrustedPerson;
    if (reviewRequest?.canSubmitRequest) {
      askTrustedPerson = document.createElement("button");
      askTrustedPerson.type = "button";
      askTrustedPerson.className = "email-link-warning-ask";
      askTrustedPerson.textContent = `Ask ${reviewRequest.trustedPerson} to check`;
    }
    const askTrustedPersonOption = askTrustedPerson
      ? createActionOption(
          askTrustedPerson,
          reviewRequest.shareMode === "one-tap"
            ? "Uses the sharing choices set up earlier."
            : "You can choose what details to include before saving a request.",
          "email-link-warning-ask-explanation",
        )
      : null;

    let setupTrustedHelp;
    let setupTrustedHelpOption;
    if (!reviewRequest) {
      setupTrustedHelp = document.createElement("button");
      setupTrustedHelp.type = "button";
      setupTrustedHelp.className = "email-link-warning-back";
      setupTrustedHelp.textContent = "Add someone you trust";
      setupTrustedHelpOption = createActionOption(
        setupTrustedHelp,
        "Set this up for future messages. This will not share the current email or notify anyone.",
        "email-link-warning-setup-explanation",
      );
    }

    let continueButton;
    if (isWebDestination(anchor)) {
      continueButton = document.createElement("button");
      continueButton.type = "button";
      continueButton.className = "email-link-warning-continue";
      continueButton.textContent = "Continue to the link";
    }
    const continueOption = continueButton
      ? createActionOption(
          continueButton,
          "Open the link anyway. It may lead to another website.",
          "email-link-warning-continue-explanation",
        )
      : null;

    if (askTrustedPersonOption) actions.append(askTrustedPersonOption);
    actions.append(goBackOption);
    if (setupTrustedHelpOption) actions.append(setupTrustedHelpOption);
    if (continueOption) actions.append(continueOption);
    dialog.append(title, emailSubjectLine);
    const demoBunnyMessage = createDemoBunnyMessage(
      anchor,
      description,
      supportBubble,
      dialog,
    );
    if (demoBunnyMessage) dialog.append(demoBunnyMessage);
    else {
      description.textContent += ` ${supportBubble.textContent}`;
      dialog.append(description);
    }
    dialog.append(moreDetails);
    dialog.append(actions);
    overlay.append(dialog);
    document.documentElement.classList.add("email-link-warning-scroll-lock");
    document.body.classList.add("email-link-warning-scroll-lock");
    document.body.append(overlay);

    let closed = false;

    function setDialog(nextDialog) {
      dialog = nextDialog;
      overlay.replaceChildren(dialog);
    }

    function showReviewPreview() {
      // Let the parent review and deselect details before the local demo queue saves them.
      const preview = document.createElement("section");
      preview.className = "email-link-warning-dialog";
      preview.setAttribute("role", "alertdialog");
      preview.setAttribute("aria-modal", "true");
      preview.setAttribute("aria-labelledby", "email-review-title");
      preview.setAttribute("aria-describedby", "email-review-description");

      const title = document.createElement("h2");
      title.id = "email-review-title";
      title.textContent = `Review what to share with ${reviewRequest.trustedPerson}`;

      const description = document.createElement("p");
      description.id = "email-review-description";
      description.textContent = `Choose which details to share with ${reviewRequest.trustedPerson}. This request is saved in the trusted person's portal on this browser; ${reviewRequest.trustedPerson} will not be notified.`;

      const fieldset = document.createElement("fieldset");
      fieldset.className = "email-link-warning-share-fields";
      const legend = document.createElement("legend");
      legend.textContent = "Details to include";
      fieldset.append(legend);

      const shareFields = getShareFieldOptions(reviewRequest, orderedReasons);

      shareFields.forEach(([key, labelText, valueText], index) => {
        const field = document.createElement("div");
        field.className = "email-link-warning-share-field";

        const label = document.createElement("label");
        label.className = "email-link-warning-share-label";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = reviewRequest.shareDefaults?.[key] !== false;
        checkbox.name = `share-field-${index}`;
        checkbox.dataset.shareKey = key;

        const labelName = document.createElement("span");
        labelName.textContent = labelText;
        label.append(checkbox, labelName);

        const value = document.createElement("p");
        value.className = "email-link-warning-share-value";
        value.textContent = valueText || "Not available";

        field.append(label, value);
        fieldset.append(field);
      });

      const actions = document.createElement("div");
      actions.className = "email-link-warning-actions";

      const backButton = document.createElement("button");
      backButton.type = "button";
      backButton.className = "email-link-warning-continue";
      backButton.textContent = "Go back to the warning";

      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "email-link-warning-primary";
      addButton.textContent = `Save request for ${reviewRequest.trustedPerson}`;

      actions.append(backButton, addButton);
      preview.append(title, description, fieldset, actions);
      setDialog(preview);

      backButton.addEventListener("click", () => {
        close();
        showPauseScreen(
          anchor,
          orderedReasons,
          onContinue,
          reviewRequest,
          summary,
          emailSubject,
        );
      });
      addButton.addEventListener("click", () => {
        const selectedFields = {};
        fieldset
          .querySelectorAll(".email-link-warning-share-field")
          .forEach((field) => {
            const checkbox = field.querySelector("input");
            if (checkbox.checked) {
              const label = field.querySelector(
                ".email-link-warning-share-label span",
              ).textContent;
              const value = field.querySelector(
                ".email-link-warning-share-value",
              ).textContent;
              selectedFields[label] = value;
            }
          });

        dispatchReviewRequest(reviewRequest, selectedFields);
        showRequestSavedConfirmation();
      });

      addButton.focus({ preventScroll: true });
    }

    function showRequestSavedConfirmation() {
      const confirmation = document.createElement("section");
      confirmation.className = "email-link-warning-dialog";
      confirmation.setAttribute("role", "alertdialog");
      confirmation.setAttribute("aria-modal", "true");
      confirmation.setAttribute(
        "aria-labelledby",
        "email-review-confirmation-title",
      );
      confirmation.setAttribute(
        "aria-describedby",
        "email-review-confirmation-description",
      );

      const title = document.createElement("h2");
      title.id = "email-review-confirmation-title";
      title.textContent = `Request saved for ${reviewRequest.trustedPerson}`;

      const description = document.createElement("p");
      description.id = "email-review-confirmation-description";
      description.textContent = `You can find it in the trusted person's portal on this browser. ${reviewRequest.trustedPerson} has not been notified.`;

      const doneButton = document.createElement("button");
      doneButton.type = "button";
      doneButton.className = "email-link-warning-primary";
      doneButton.textContent = "Back to the email";
      doneButton.addEventListener("click", close);

      const actions = document.createElement("div");
      actions.className = "email-link-warning-actions";
      actions.append(doneButton);
      confirmation.append(title, description, actions);
      setDialog(confirmation);
      doneButton.focus({ preventScroll: true });
    }

    function close() {
      // Remove the overlay and restore page scrolling and focus when the dialog closes.
      if (closed) return;
      closed = true;
      document.removeEventListener("keydown", handleKeydown, true);
      overlay.remove();
      document.documentElement.classList.remove(
        "email-link-warning-scroll-lock",
      );
      document.body.classList.remove("email-link-warning-scroll-lock");
      if (anchor.isConnected) anchor.focus({ preventScroll: true });
    }

    function handleKeydown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;

      const controls = [
        ...dialog.querySelectorAll("button, summary, input"),
      ].filter((control) => {
        const details = control.closest("details");
        return (
          !details ||
          details.open ||
          control.tagName.toLowerCase() === "summary"
        );
      });
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    goBack.addEventListener("click", close);
    setupTrustedHelp?.addEventListener("click", () => {
      close();
      chrome.runtime.sendMessage({ type: "open-options-page" }).catch(() => {
        // The extension may have been reloaded or disabled while this page was open.
      });
    });
    askTrustedPerson?.addEventListener("click", () => {
      if (reviewRequest.shareMode === "one-tap") {
        dispatchReviewRequest(
          reviewRequest,
          getConfiguredShareFields(reviewRequest),
        );
        showRequestSavedConfirmation();
        return;
      }
      showReviewPreview();
    });
    continueButton?.addEventListener("click", () => {
      if (!isWebDestination(anchor)) return;
      const destination = anchor.href;
      const target = anchor.target === "_blank" ? "_blank" : "_self";
      close();
      onContinue(destination, target);
    });
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) close();
    });
    document.addEventListener("keydown", handleKeydown, true);
    (askTrustedPerson || goBack).focus({ preventScroll: true });
  }

  window.EmailLinkWarningUI = { addDemoBunnyNudge, showPauseScreen };
})();

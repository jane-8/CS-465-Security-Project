(() => {
  // Build the pause dialog and trusted-person sharing flow for the selected link.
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

  // Show the warning and help prompt beside the chosen avatar in the pause screen.
  function createAvatarMessage(
    anchor,
    messageBubble,
    supportBubble,
    dialog,
    avatarId,
  ) {
    const companion = document.createElement("div");
    const avatar = EmailLinkWarningAvatars.list().find(
      (item) => item.id === EmailLinkWarningAvatars.normalizeId(avatarId),
    );
    companion.className = `email-link-warning-companion email-link-warning-companion--${avatar.palette}`;
    const avatarImage = EmailLinkWarningAvatars.createAvatar(
      avatar.id,
      "email-link-warning-companion-avatar",
    );
    messageBubble.classList.add("email-link-warning-companion-bubble");
    supportBubble.className =
      "email-link-warning-companion-bubble email-link-warning-support-bubble";

    const bubbleStack = document.createElement("div");
    bubbleStack.className = "email-link-warning-bubble-stack";
    bubbleStack.append(messageBubble, supportBubble);
    companion.append(avatarImage, bubbleStack);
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
        EmailLinkWarningReasons.orderReasons(reasons)
          .map((code) => EmailLinkWarningReasons.getCopy(code))
          .join("\n"),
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
    avatarId = EmailLinkWarningAvatars.DEFAULT_ID,
  ) {
    const selectedAvatar = EmailLinkWarningAvatars.list().find(
      (item) => item.id === EmailLinkWarningAvatars.normalizeId(avatarId),
    );
    const applyAvatarTheme = (element) => {
      element.classList.add(
        "email-link-warning-dialog--themed",
        `email-link-warning-dialog--${selectedAvatar.palette}`,
      );
    };

    const orderedReasons = EmailLinkWarningReasons.orderReasons(reasons);

    const overlay = document.createElement("div");
    overlay.className = "email-link-warning-overlay";

    let dialog = document.createElement("section");
    dialog.className = "email-link-warning-dialog";
    applyAvatarTheme(dialog);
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
      listItem.append(EmailLinkWarningReasons.createReasonContent(item, trustedPersonName));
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
    const avatarMessage = createAvatarMessage(
      anchor,
      description,
      supportBubble,
      dialog,
      avatarId,
    );
    if (avatarMessage) dialog.append(avatarMessage);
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
      applyAvatarTheme(dialog);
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
          avatarId,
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

  window.EmailLinkWarningUI = {
    renderMessageLinkPrompts: EmailLinkWarningMessagePrompts.renderMessageLinkPrompts,
    showPauseScreen,
  };
})();

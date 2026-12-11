const queueItems = document.querySelector("#review-queue-items");
const queueEmpty = document.querySelector("#queue-empty");
const clearQueueButton = document.querySelector("#clear-demo-queue");
let openRequestId = "";

// Rebuild the portal from local demo storage whenever a request changes.
function renderQueue() {
  const requests = EmailWarningDemoQueue.read();
  queueItems.replaceChildren();
  queueEmpty.hidden = requests.length > 0;
  clearQueueButton.hidden = requests.length === 0;

  requests.forEach((request) => {
    const requesterName = request.demoPersonaName || request.parentName || "the person using the extension";
    const card = document.createElement("article");
    card.className = request.reviewedAt
      ? "queue-card queue-card-reviewed"
      : "queue-card queue-card-pending";

    const heading = document.createElement("h3");
    heading.textContent = request.demoPersonaName
      ? `Simulated request from ${requesterName}`
      : `Review request from ${requesterName}`;
    const deleteRequest = document.createElement("button");
    deleteRequest.type = "button";
    deleteRequest.className = "queue-delete";
    deleteRequest.dataset.deleteRequestId = request.id;
    deleteRequest.textContent = "×";
    deleteRequest.setAttribute(
      "aria-label",
      `Delete review request from ${requesterName} and remove its suggestion from the fake inbox`,
    );
    deleteRequest.title = "Delete request and its email suggestion";
    const cardHeader = document.createElement("div");
    cardHeader.className = "queue-card-header";
    cardHeader.append(heading, deleteRequest);

    const status = document.createElement("p");
    status.className = "queue-status";
    status.textContent = request.reviewedAt
      ? `Marked reviewed on ${new Date(request.reviewedAt).toLocaleString()} · saved only in this browser`
      : "Needs review · saved only in this browser";

    const toggleReview = document.createElement("button");
    toggleReview.type = "button";
    toggleReview.className = "queue-action";
    toggleReview.dataset.reviewId = request.id;
    const panelId = `review-panel-${request.id}`;
    const isOpen = openRequestId === request.id;
    toggleReview.textContent = isOpen
      ? "Close review"
      : (request.reviewedAt ? "View review" : "Review request");
    toggleReview.setAttribute("aria-expanded", String(isOpen));
    toggleReview.setAttribute("aria-controls", panelId);
    card.append(cardHeader, status, toggleReview);

    const panel = document.createElement("section");
    panel.className = "queue-review";
    panel.id = panelId;
    panel.hidden = !isOpen;
    if (isOpen) {
      const panelHeading = document.createElement("h4");
      panelHeading.textContent = "Shared details of the flagged email";
      panel.append(panelHeading);

      const details = document.createElement("dl");
      details.className = "queue-details";
      // Use text nodes for shared email content so email text is displayed, never executed as HTML.
      Object.entries(request.fields || {}).forEach(([label, value]) => {
        const field = document.createElement("div");
        field.className = "queue-detail";
        const normalizedLabel = label.toLowerCase();
        if (normalizedLabel.includes("excerpt")) field.classList.add("queue-detail-excerpt");
        if (normalizedLabel.includes("link")) field.classList.add("queue-detail-link");
        const fieldLabel = document.createElement("dt");
        fieldLabel.className = "queue-detail-label";
        const fieldValue = document.createElement("dd");
        fieldValue.className = "queue-detail-value";
        if (normalizedLabel === "link shown and destination") {
          const [shown = "Not available", ...destinationParts] = String(value || "").split("\n");
          const destination = destinationParts.join("\n") || "Not available";
          fieldLabel.textContent = "Link information";
          const shownLabel = document.createElement("strong");
          shownLabel.textContent = "What the email shows: ";
          const destinationLabel = document.createElement("strong");
          destinationLabel.textContent = "Address this link opens first: ";
          fieldValue.append(
            shownLabel,
            document.createTextNode(shown || "Not available"),
            document.createElement("br"),
            destinationLabel,
            document.createTextNode(destination),
          );
        } else {
          fieldLabel.textContent = label;
          fieldValue.textContent = value;
        }
        field.append(fieldLabel, fieldValue);
        details.append(field);
      });
      panel.append(details);

      const suggestionSection = document.createElement("section");
      suggestionSection.className = "queue-suggestion";
      if (request.reviewedAt) {
        const suggestionHeading = document.createElement("h4");
        suggestionHeading.textContent = `Suggestion from ${request.trustedPerson || "trusted person"}`;
        const suggestion = document.createElement("p");
        suggestion.className = "queue-detail-value";
        suggestion.textContent = request.reviewSuggestion || "No suggestion was added.";
        suggestionSection.append(suggestionHeading, suggestion);
      } else {
        const suggestionLabel = document.createElement("label");
        suggestionLabel.className = "queue-suggestion-label";
        suggestionLabel.htmlFor = `suggestion-${request.id}`;
        suggestionLabel.textContent = `Suggestion for ${requesterName} (optional)`;
        const suggestionInput = document.createElement("textarea");
        suggestionInput.className = "queue-suggestion-input";
        suggestionInput.id = `suggestion-${request.id}`;
        suggestionInput.maxLength = 500;
        suggestionInput.placeholder = "For example: Don't use the link. Call the company using a number you already trust.";
        const markReviewed = document.createElement("button");
        markReviewed.type = "button";
        markReviewed.className = "queue-action queue-action-primary";
        markReviewed.dataset.markReviewedId = request.id;
        markReviewed.textContent = "Mark reviewed";
        suggestionSection.append(suggestionLabel, suggestionInput, markReviewed);
      }
      panel.append(suggestionSection);

      const panelNote = document.createElement("p");
      panelNote.className = "queue-review-note";
      panelNote.textContent = `This only updates the local demo queue. It does not notify ${requesterName} or verify who reviewed it.`;
      panel.append(panelNote);
    }
    card.append(panel);
    queueItems.append(card);
  });
}

queueItems.addEventListener("click", (event) => {
  // One delegated listener handles controls for every request card.
  const reviewToggle = event.target.closest("[data-review-id]");
  if (reviewToggle) {
    const requestId = reviewToggle.dataset.reviewId;
    openRequestId = openRequestId === requestId ? "" : requestId;
    renderQueue();
    queueItems.querySelector(`[data-review-id="${CSS.escape(requestId)}"]`)?.focus();
    return;
  }

  const deleteRequest = event.target.closest("[data-delete-request-id]");
  if (deleteRequest) {
    const requestId = deleteRequest.dataset.deleteRequestId;
    if (!window.confirm(
      "Delete this review request? The trusted person's suggestion banner for this email will also be removed from the fake inbox. The original email will stay. This cannot be undone.",
    )) return;

    const requests = EmailWarningDemoQueue.read();
    const deletedIndex = requests.findIndex((item) => item.id === requestId);
    if (deletedIndex === -1) return;
    requests.splice(deletedIndex, 1);
    EmailWarningDemoQueue.write(requests);
    if (openRequestId === requestId) openRequestId = "";
    renderQueue();

    const remainingReviewButtons = queueItems.querySelectorAll("[data-review-id]");
    const nextButton = remainingReviewButtons[Math.min(deletedIndex, remainingReviewButtons.length - 1)];
    (nextButton || document.querySelector("#queue-title")).focus();
    return;
  }

  const markReviewed = event.target.closest("[data-mark-reviewed-id]");
  if (!markReviewed) return;
  const requestId = markReviewed.dataset.markReviewedId;
  const requests = EmailWarningDemoQueue.read();
  const request = requests.find((item) => item.id === requestId);
  if (!request) return;
  request.reviewedAt = new Date().toISOString();
  request.reviewSuggestion = queueItems.querySelector(`#suggestion-${CSS.escape(requestId)}`)?.value.trim() || "";
  EmailWarningDemoQueue.write(requests);
  openRequestId = requestId;
  renderQueue();
  queueItems.querySelector(`[data-review-id="${CSS.escape(requestId)}"]`)?.focus();
});

clearQueueButton.addEventListener("click", () => {
  if (!window.confirm(
    "Clear all review requests? This also removes their trusted person's suggestion banners from the fake inbox. The original emails will stay.",
  )) return;
  EmailWarningDemoQueue.clear();
  openRequestId = "";
  renderQueue();
});

document.querySelector("#back-to-inbox").addEventListener("click", () => {
  window.location.assign("test-page.html");
});

window.addEventListener("storage", (event) => {
  if (event.key === EmailWarningDemoQueue.STORAGE_KEY) renderQueue();
});

renderQueue();

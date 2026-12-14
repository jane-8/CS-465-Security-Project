const queueItems = document.querySelector("#review-queue-items");
const queueEmpty = document.querySelector("#queue-empty");
const clearQueueButton = document.querySelector("#clear-demo-queue");
const queueToolbar = document.querySelector("#queue-toolbar");
const queueWorkspace = document.querySelector("#queue-workspace");
const detailPanel = document.querySelector("#request-detail");
let activeFilter = "pending";
let selectedRequestId = "";

function getRequesterName(request) {
  // Read the previous local queue field so existing demo requests remain understandable.
  return request.demoPersonaName || request.userName || request.parentName || "the person using the extension";
}

function getSubject(request) {
  return request.fields?.Subject || "Email link request";
}

function getRequestTimestamp(request) {
  const date = new Date(request.createdAt);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

function createDeleteButton(request) {
  const deleteRequest = document.createElement("button");
  deleteRequest.type = "button";
  deleteRequest.className = "queue-delete";
  deleteRequest.dataset.deleteRequestId = request.id;
  deleteRequest.textContent = "×";
  deleteRequest.setAttribute(
    "aria-label",
    `Delete request from ${getRequesterName(request)} and remove its suggestion from the fake inbox`,
  );
  deleteRequest.title = "Delete request and its email suggestion";
  return deleteRequest;
}

function renderRequestRow(request) {
  const isReviewed = Boolean(request.reviewedAt);
  const isSelected = selectedRequestId === request.id;
  const row = document.createElement("article");
  row.className = `request-row ${isReviewed ? "request-row-reviewed" : "request-row-pending"}${isSelected ? " is-selected" : ""}`;
  row.setAttribute("role", "listitem");

  const selectRequest = document.createElement("button");
  selectRequest.type = "button";
  selectRequest.className = "request-row-select";
  selectRequest.dataset.selectRequestId = request.id;
  selectRequest.setAttribute("aria-pressed", String(isSelected));

  const firstLine = document.createElement("span");
  firstLine.className = "request-row-first-line";
  const requester = document.createElement("span");
  requester.className = "request-row-person";
  requester.textContent = getRequesterName(request);
  const status = document.createElement("span");
  status.className = "request-row-status";
  status.textContent = isReviewed ? "Reviewed" : "Needs review";
  firstLine.append(requester, status);

  const subject = document.createElement("span");
  subject.className = "request-row-subject";
  subject.textContent = getSubject(request);

  const metadata = document.createElement("span");
  metadata.className = "request-row-metadata";
  const sender = request.fields?.Sender;
  metadata.textContent = sender
    ? `${sender} · ${getRequestTimestamp(request)}`
    : getRequestTimestamp(request);

  selectRequest.append(firstLine, subject, metadata);
  row.append(selectRequest, createDeleteButton(request));
  return row;
}

function createSharedDetails(request) {
  const details = document.createElement("dl");
  details.className = "queue-details";
  // Assign shared email text through textContent so it is displayed, never interpreted as markup.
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
  return details;
}

function renderRequestDetail(request) {
  detailPanel.replaceChildren();
  if (!request) {
    const emptyDetail = document.createElement("p");
    emptyDetail.className = "request-detail-empty";
    emptyDetail.textContent = activeFilter === "pending"
      ? "No requests need review. Choose Reviewed to see completed requests."
      : "No reviewed requests yet.";
    detailPanel.append(emptyDetail);
    return;
  }

  const requesterName = getRequesterName(request);
  const isReviewed = Boolean(request.reviewedAt);
  const header = document.createElement("header");
  header.className = "request-detail-header";
  const subject = document.createElement("h3");
  subject.textContent = getSubject(request);
  const requester = document.createElement("p");
  requester.className = "request-detail-requester";
  requester.textContent = request.demoPersonaName
    ? `Simulated request from ${requesterName}`
    : `Review request from ${requesterName}`;
  const status = document.createElement("p");
  status.className = `request-detail-status ${isReviewed ? "is-reviewed" : "is-pending"}`;
  status.textContent = isReviewed
    ? `Reviewed ${new Date(request.reviewedAt).toLocaleString()}`
    : `Needs review · received ${getRequestTimestamp(request)}`;
  header.append(subject, requester, status);
  detailPanel.append(header);

  const detailsHeading = document.createElement("h4");
  detailsHeading.className = "request-detail-section-title";
  detailsHeading.textContent = "Shared details of the flagged email";
  detailPanel.append(detailsHeading, createSharedDetails(request));

  const suggestionSection = document.createElement("section");
  suggestionSection.className = "queue-suggestion";
  if (isReviewed) {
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
  detailPanel.append(suggestionSection);

  const panelNote = document.createElement("p");
  panelNote.className = "queue-review-note";
  panelNote.textContent = `This only updates the local demo portal. It does not notify ${requesterName} or verify who reviewed it.`;
  detailPanel.append(panelNote);
}

// Rebuild the inbox list and selected message from local demo storage.
function renderQueue() {
  const requests = EmailWarningDemoQueue.read();
  const pending = requests.filter((request) => !request.reviewedAt);
  const reviewed = requests.filter((request) => Boolean(request.reviewedAt));
  const visibleRequests = activeFilter === "reviewed" ? reviewed : pending;
  queueItems.replaceChildren();

  document.querySelector("#pending-count").textContent = String(pending.length);
  document.querySelector("#reviewed-count").textContent = String(reviewed.length);
  document.querySelectorAll("[data-filter]").forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  queueEmpty.hidden = requests.length > 0;
  queueToolbar.hidden = requests.length === 0;
  queueWorkspace.hidden = requests.length === 0;
  clearQueueButton.hidden = requests.length === 0;

  if (requests.length === 0) {
    selectedRequestId = "";
    detailPanel.replaceChildren();
    return;
  }

  if (!visibleRequests.some((request) => request.id === selectedRequestId)) {
    selectedRequestId = visibleRequests[0]?.id || "";
  }

  if (visibleRequests.length === 0) {
    const emptyList = document.createElement("p");
    emptyList.className = "request-list-empty";
    emptyList.textContent = activeFilter === "pending"
      ? "No requests need review."
      : "No reviewed requests yet.";
    queueItems.append(emptyList);
  } else {
    visibleRequests.forEach((request) => queueItems.append(renderRequestRow(request)));
  }

  const selectedRequest = visibleRequests.find((request) => request.id === selectedRequestId);
  renderRequestDetail(selectedRequest);
}

document.querySelector(".queue-filters").addEventListener("click", (event) => {
  const filterButton = event.target.closest("[data-filter]");
  if (!filterButton) return;
  activeFilter = filterButton.dataset.filter;
  selectedRequestId = "";
  renderQueue();
  document.querySelector(`[data-filter="${CSS.escape(activeFilter)}"]`).focus();
});

queueItems.addEventListener("click", (event) => {
  const selectRequest = event.target.closest("[data-select-request-id]");
  if (selectRequest) {
    selectedRequestId = selectRequest.dataset.selectRequestId;
    renderQueue();
    queueItems.querySelector(`[data-select-request-id="${CSS.escape(selectedRequestId)}"]`)?.focus();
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
    if (selectedRequestId === requestId) selectedRequestId = "";
    renderQueue();
    const nextFocusTarget = queueItems.querySelector("[data-select-request-id]")
      || (requests.length > 0
        ? document.querySelector(`[data-filter="${CSS.escape(activeFilter)}"]`)
        : document.querySelector("#queue-title"));
    nextFocusTarget?.focus();
  }
});

detailPanel.addEventListener("click", (event) => {
  const markReviewed = event.target.closest("[data-mark-reviewed-id]");
  if (!markReviewed) return;
  const requestId = markReviewed.dataset.markReviewedId;
  const requests = EmailWarningDemoQueue.read();
  const request = requests.find((item) => item.id === requestId);
  if (!request) return;
  request.reviewedAt = new Date().toISOString();
  request.reviewSuggestion = detailPanel.querySelector(`#suggestion-${CSS.escape(requestId)}`)?.value.trim() || "";
  EmailWarningDemoQueue.write(requests);
  activeFilter = "reviewed";
  selectedRequestId = requestId;
  renderQueue();
  queueItems.querySelector(`[data-select-request-id="${CSS.escape(requestId)}"]`)?.focus();
});

clearQueueButton.addEventListener("click", () => {
  if (!window.confirm(
    "Clear all review requests? This also removes their trusted person's suggestion banners from the fake inbox. The original emails will stay.",
  )) return;
  EmailWarningDemoQueue.clear();
  selectedRequestId = "";
  renderQueue();
  document.querySelector("#queue-title").focus();
});

document.querySelector("#back-to-inbox").addEventListener("click", () => {
  window.location.assign("test-page.html");
});

window.addEventListener("storage", (event) => {
  if (event.key === EmailWarningDemoQueue.STORAGE_KEY) renderQueue();
});

renderQueue();

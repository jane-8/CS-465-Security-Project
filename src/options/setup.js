const { readSettings, writeSettings } = EmailLinkWarningSettings;
const form = document.querySelector("#setup-form");
const parentNameInput = document.querySelector("#parent-name");
const avatarOptions = document.querySelector("#avatar-options");
const contactsList = document.querySelector("#contacts-list");
const emptyContacts = document.querySelector("#empty-contacts");
const nameInput = document.querySelector("#contact-name");
const emailInput = document.querySelector("#contact-email");
const contactError = document.querySelector("#contact-error");
const knownSendersList = document.querySelector("#known-senders-list");
const emptyKnownSenders = document.querySelector("#empty-known-senders");
const knownSenderNameInput = document.querySelector("#known-sender-name");
const knownSenderEmailInput = document.querySelector("#known-sender-email");
const knownSenderError = document.querySelector("#known-sender-error");
const saveStatus = document.querySelector("#save-status");
let settings = EmailLinkWarningSettings.normalizeSettings();

function updateSelectedAvatarStyle() {
  avatarOptions.querySelectorAll(".avatar-choice").forEach((choice) => {
    choice.classList.toggle(
      "is-selected",
      choice.querySelector('input[name="avatar"]')?.checked === true,
    );
  });
}

function renderAvatarChoices() {
  // Draw choices from the shared catalog so future avatars need no setup-specific markup.
  avatarOptions.replaceChildren();
  EmailLinkWarningAvatars.list().forEach((avatar) => {
    const choice = document.createElement("label");
    choice.className = "avatar-choice";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "avatar";
    radio.value = avatar.id;
    radio.checked = settings.avatar === avatar.id;
    radio.addEventListener("change", () => {
      settings.avatar = avatar.id;
      updateSelectedAvatarStyle();
    });

    const preview = document.createElement("span");
    preview.className = "avatar-choice-icon";
    preview.append(EmailLinkWarningAvatars.createAvatar(avatar.id, "setup-avatar-preview"));

    const name = document.createElement("span");
    name.className = "avatar-choice-name";
    name.textContent = avatar.name;

    choice.append(radio, preview, name);
    avatarOptions.append(choice);
  });
  updateSelectedAvatarStyle();
}

// IDs connect each saved contact to its radio button and primary-contact setting.
function createId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `contact-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function renderContacts() {
  // Build DOM nodes and assign user-entered strings as text, rather than HTML.
  contactsList.replaceChildren();
  emptyContacts.hidden = settings.trustedContacts.length > 0;

  settings.trustedContacts.forEach((contact) => {
    const card = document.createElement("div");
    card.className = "contact-card";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "primary-contact";
    radio.id = `primary-${contact.id}`;
    radio.value = contact.id;
    radio.checked = settings.primaryContactId === contact.id;
    radio.setAttribute("aria-label", `Suggest ${contact.name} first`);

    const label = document.createElement("label");
    label.htmlFor = radio.id;
    const contactName = document.createElement("span");
    contactName.className = "contact-name";
    contactName.textContent = contact.name;
    const contactEmail = document.createElement("span");
    contactEmail.className = "contact-email";
    contactEmail.textContent = contact.email;
    label.append(contactName, contactEmail);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.dataset.removeContact = contact.id;
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${contact.name}`);

    card.append(radio, label, remove);
    contactsList.append(card);
  });
}

function renderKnownSenders() {
  knownSendersList.replaceChildren();
  emptyKnownSenders.hidden = settings.knownSenders.length > 0;

  settings.knownSenders.forEach((sender) => {
    const card = document.createElement("div");
    card.className = "contact-card known-sender-card";

    const label = document.createElement("div");
    const senderName = document.createElement("span");
    senderName.className = "contact-name";
    senderName.textContent = sender.name;
    const senderEmail = document.createElement("span");
    senderEmail.className = "contact-email";
    senderEmail.textContent = sender.email;
    label.append(senderName, senderEmail);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.dataset.removeKnownSender = sender.id;
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${sender.name}`);

    card.append(label, remove);
    knownSendersList.append(card);
  });
}

function showContactError(message) {
  contactError.textContent = message;
  contactError.hidden = !message;
}

document.querySelector("#add-contact").addEventListener("click", () => {
  // Validate a contact before adding it to the in-memory settings being edited.
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  if (!name || !email || !emailInput.validity.valid) {
    showContactError("Enter the person's name and a valid email address.");
    (!name ? nameInput : emailInput).focus();
    return;
  }

  const duplicate = settings.trustedContacts.some(
    (contact) => contact.email.toLowerCase() === email.toLowerCase(),
  );
  if (duplicate) {
    showContactError("That email address is already in the trusted people list.");
    emailInput.focus();
    return;
  }

  const contact = { id: createId(), name, email };
  settings.trustedContacts.push(contact);
  if (!settings.primaryContactId) settings.primaryContactId = contact.id;
  nameInput.value = "";
  emailInput.value = "";
  showContactError("");
  saveStatus.textContent = "Person added. Save setup to keep this change.";
  renderContacts();
  document.querySelector(`#primary-${CSS.escape(contact.id)}`).focus();
});

document.querySelector("#add-known-sender").addEventListener("click", () => {
  const name = knownSenderNameInput.value.trim();
  const email = knownSenderEmailInput.value.trim();
  if (!name || !email || !knownSenderEmailInput.validity.valid) {
    knownSenderError.textContent = "Enter a name and a valid email address.";
    knownSenderError.hidden = false;
    (!name ? knownSenderNameInput : knownSenderEmailInput).focus();
    return;
  }

  const duplicate = settings.knownSenders.some(
    (sender) => sender.email.toLowerCase() === email.toLowerCase(),
  );
  if (duplicate) {
    knownSenderError.textContent = "That email address is already in the recognized senders list.";
    knownSenderError.hidden = false;
    knownSenderEmailInput.focus();
    return;
  }

  settings.knownSenders.push({ id: createId(), name, email });
  knownSenderNameInput.value = "";
  knownSenderEmailInput.value = "";
  knownSenderError.textContent = "";
  knownSenderError.hidden = true;
  saveStatus.textContent = "Address added. Save setup to keep this change.";
  renderKnownSenders();
});

knownSendersList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-known-sender]");
  if (!removeButton) return;
  settings.knownSenders = settings.knownSenders.filter(
    (sender) => sender.id !== removeButton.dataset.removeKnownSender,
  );
  saveStatus.textContent = "Address removed. Save setup to keep this change.";
  renderKnownSenders();
});

contactsList.addEventListener("change", (event) => {
  if (event.target.matches('input[name="primary-contact"]')) {
    settings.primaryContactId = event.target.value;
  }
});

contactsList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-contact]");
  if (!removeButton) return;
  const removedId = removeButton.dataset.removeContact;
  settings.trustedContacts = settings.trustedContacts.filter((contact) => contact.id !== removedId);
  if (settings.primaryContactId === removedId) {
    settings.primaryContactId = settings.trustedContacts[0]?.id || "";
  }
  saveStatus.textContent = "Person removed. Save setup to keep this change.";
  renderContacts();
});

form.addEventListener("submit", async (event) => {
  // Save all form choices together so unsaved edits are not partially persisted.
  event.preventDefault();
  if (nameInput.value.trim() || emailInput.value.trim()) {
    showContactError("Choose Add person before saving this contact.");
    (!nameInput.value.trim() ? nameInput : emailInput).focus();
    return;
  }
  if (knownSenderNameInput.value.trim() || knownSenderEmailInput.value.trim()) {
    knownSenderError.textContent = "Choose Add address before saving this entry.";
    knownSenderError.hidden = false;
    (!knownSenderNameInput.value.trim() ? knownSenderNameInput : knownSenderEmailInput).focus();
    return;
  }
  settings.shareDefaults = Object.fromEntries(
    [...document.querySelectorAll("[data-share-key]")].map((input) => [
      input.dataset.shareKey,
      input.checked,
    ]),
  );
  settings.shareMode = document.querySelector('[name="share-mode"]:checked')?.value || "review";
  if (settings.shareMode === "one-tap" && !Object.values(settings.shareDefaults).some(Boolean)) {
    saveStatus.textContent = "Choose at least one detail to share for one-tap requests.";
    document.querySelector("[data-share-key]")?.focus();
    return;
  }
  settings.parentName = parentNameInput.value.trim();
  settings.avatar = document.querySelector('[name="avatar"]:checked')?.value
    || EmailLinkWarningAvatars.DEFAULT_ID;
  settings = EmailLinkWarningSettings.normalizeSettings(settings);

  try {
    settings = await writeSettings(settings);
    renderContacts();
    saveStatus.textContent = settings.primaryContactId
      ? "Setup saved in this browser. The selected trusted person will be suggested when asking for help."
      : "Setup saved. Add a trusted person before using the ask-for-help option.";
  } catch {
    saveStatus.textContent = "Settings could not be saved. Please try again.";
  }
});

async function loadSetup() {
  try {
    settings = await readSettings();
    renderContacts();
    renderKnownSenders();
    renderAvatarChoices();
    parentNameInput.value = settings.parentName;
    document.querySelectorAll("[data-share-key]").forEach((input) => {
      input.checked = settings.shareDefaults[input.dataset.shareKey];
    });
    document.querySelectorAll("[data-share-mode]").forEach((input) => {
      input.checked = input.value === settings.shareMode;
    });
    saveStatus.textContent = settings.trustedContacts.length || settings.knownSenders.length
      ? "Current setup loaded."
      : "Add a trusted person to get started.";
  } catch {
    saveStatus.textContent = "Settings could not be loaded. Try reloading this page.";
  }
}

renderAvatarChoices();
loadSetup();

// The toolbar popup changes the master warning switch and links to full setup.
const enabledInput = document.querySelector("#enabled");
const status = document.querySelector("#status");
const trustedStatus = document.querySelector("#trusted-status");

async function loadTrustedStatus() {
  try {
    const settings = await EmailLinkWarningSettings.readSettings();
    const contact = settings.trustedContacts.find(
      (candidate) => candidate.id === settings.primaryContactId,
    );
    trustedStatus.textContent = contact
      ? `Trusted person: ${contact.name}`
      : "No trusted person set up yet.";
  } catch {
    trustedStatus.textContent = "Trusted help settings are not available.";
  }
}

chrome.storage.local.get({ enabled: true }, ({ enabled }) => {
  enabledInput.checked = enabled !== false;
  status.textContent = enabledInput.checked ? "Warnings are on." : "Warnings are off.";
});

enabledInput.addEventListener("change", async () => {
  await chrome.storage.local.set({ enabled: enabledInput.checked });
  status.textContent = enabledInput.checked ? "Warnings are on." : "Warnings are off.";
});

document.querySelector("#open-setup").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

loadTrustedStatus();

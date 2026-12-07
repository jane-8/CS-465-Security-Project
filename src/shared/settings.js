(() => {
  const STORAGE_KEY = "emailLinkWarningSettings";
  const DEFAULT_SETTINGS = {
    version: 1,
    trustedContacts: [],
    primaryContactId: "",
    shareDefaults: {
      sender: true,
      subject: true,
      excerpt: false,
      link: true,
      reasons: true,
    },
  };

  function normalizeSettings(value) {
    const settings = value && typeof value === "object" ? value : {};
    const contacts = Array.isArray(settings.trustedContacts)
      ? settings.trustedContacts
          .filter((contact) => contact && typeof contact === "object")
          .map((contact) => ({
            id: String(contact.id || ""),
            name: String(contact.name || "").trim(),
            email: String(contact.email || "").trim(),
          }))
          .filter((contact) => contact.id && contact.name && contact.email)
      : [];
    const contactIds = new Set(contacts.map((contact) => contact.id));
    const shareDefaults = settings.shareDefaults && typeof settings.shareDefaults === "object"
      ? settings.shareDefaults
      : {};

    return {
      version: 1,
      trustedContacts: contacts,
      primaryContactId: contactIds.has(String(settings.primaryContactId || ""))
        ? String(settings.primaryContactId)
        : (contacts[0]?.id || ""),
      shareDefaults: Object.fromEntries(
        Object.entries(DEFAULT_SETTINGS.shareDefaults).map(([key, defaultValue]) => [
          key,
          typeof shareDefaults[key] === "boolean" ? shareDefaults[key] : defaultValue,
        ]),
      ),
    };
  }

  async function readSettings() {
    const stored = await chrome.storage.local.get(STORAGE_KEY);
    return normalizeSettings(stored[STORAGE_KEY]);
  }

  async function writeSettings(value) {
    const settings = normalizeSettings(value);
    await chrome.storage.local.set({ [STORAGE_KEY]: settings });
    return settings;
  }

  globalThis.EmailLinkWarningSettings = {
    STORAGE_KEY,
    DEFAULT_SETTINGS,
    normalizeSettings,
    readSettings,
    writeSettings,
  };
})();

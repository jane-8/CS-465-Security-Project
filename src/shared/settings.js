(() => {
  const STORAGE_KEY = "emailLinkWarningSettings";
  // Keep conservative sharing defaults in one reusable object.
  const DEFAULT_SETTINGS = {
    version: 6,
    userName: "",
    avatar: "bunny",
    trustedContacts: [],
    knownSenders: [],
    primaryContactId: "",
    shareMode: "review",
    shareDefaults: {
      sender: true,
      subject: true,
      excerpt: false,
      link: true,
      reasons: true,
    },
  };

  function normalizeSettings(value) {
    // Treat stored values as untrusted input and rebuild only the settings this app uses.
    const settings = value && typeof value === "object" ? value : {};
    // Migrate the earlier local name field without losing the value already saved in Chrome.
    const savedUserName = typeof settings.userName === "string"
      ? settings.userName
      : (typeof settings.parentName === "string" ? settings.parentName : "");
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
    const knownSenders = Array.isArray(settings.knownSenders)
      ? settings.knownSenders
          .filter((sender) => sender && typeof sender === "object")
          .map((sender) => ({
            id: String(sender.id || ""),
            name: String(sender.name || "").trim(),
            email: String(sender.email || "").trim(),
          }))
          .filter((sender) => sender.id && sender.name && sender.email)
      : [];
    const contactIds = new Set(contacts.map((contact) => contact.id));
    const shareDefaults = settings.shareDefaults && typeof settings.shareDefaults === "object"
      ? settings.shareDefaults
      : {};

    return {
      version: 6,
      userName: savedUserName.trim().slice(0, 80),
      avatar: globalThis.EmailLinkWarningAvatars
        ? globalThis.EmailLinkWarningAvatars.normalizeId(settings.avatar)
        : "bunny",
      trustedContacts: contacts,
      knownSenders,
      primaryContactId: contactIds.has(String(settings.primaryContactId || ""))
        ? String(settings.primaryContactId)
        : (contacts[0]?.id || ""),
      shareMode: settings.shareMode === "one-tap" ? "one-tap" : "review",
      shareDefaults: Object.fromEntries(
        Object.entries(DEFAULT_SETTINGS.shareDefaults).map(([key, defaultValue]) => [
          key,
          typeof shareDefaults[key] === "boolean" ? shareDefaults[key] : defaultValue,
        ]),
      ),
    };
  }

  async function readSettings() {
    // Chrome storage is local to this browser profile; this prototype does not sync settings.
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

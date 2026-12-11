(() => {
  // These URL patterns are lightweight clues, not a reputation service or full shortener registry.
  const SHORTENER_HOSTS = new Set([
    "bit.ly",
    "buff.ly",
    "cutt.ly",
    "is.gd",
    "lnkd.in",
    "ow.ly",
    "rebrand.ly",
    "rb.gy",
    "shorturl.at",
    "t.co",
    "tiny.cc",
    "tinyurl.com",
    "v.gd",
  ]);
  const REDIRECT_PARAMETER_NAMES = new Set([
    "continue",
    "dest",
    "destination",
    "next",
    "redirect",
    "redirect_uri",
    "redirect_url",
    "target",
    "to",
    "u",
    "url",
  ]);

  function cleanHost(hostname) {
    return hostname.toLowerCase().replace(/^www\./, "");
  }

  function isIpAddress(hostname) {
    return /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(":");
  }

  function hasExternalRedirectParameter(destination) {
    // Inspect only named URL parameters; never follow or resolve the redirect.
    for (const [key, value] of destination.searchParams) {
      if (!REDIRECT_PARAMETER_NAMES.has(key.toLowerCase())) continue;
      try {
        const embedded = new URL(value);
        if (
          (embedded.protocol === "http:" || embedded.protocol === "https:") &&
          cleanHost(embedded.hostname) !== cleanHost(destination.hostname)
        ) {
          return true;
        }
      } catch {
        // Ignore ordinary values that are not complete URLs.
      }
    }
    return false;
  }

  function getReasons(anchor) {
    // Parse the browser-resolved href so relative links are checked as their actual destination.
    let destination;
    try {
      destination = new URL(anchor.href);
    } catch {
      return ["destination could not be read"];
    }

    if (destination.protocol === "mailto:" || destination.protocol === "tel:") return [];
    if (destination.protocol !== "http:" && destination.protocol !== "https:") {
      return ["uses an unexpected link type"];
    }

    const reasons = [];
    if (destination.protocol !== "https:") reasons.push("not using HTTPS");
    if (destination.username || destination.password) reasons.push("contains login information");
    if (destination.hostname.startsWith("xn--") || destination.hostname.includes(".xn--")) {
      reasons.push("uses an internationalized domain name");
    }
    if (isIpAddress(destination.hostname)) reasons.push("uses an IP address instead of a domain name");

    const visibleText = anchor.textContent.trim();
    if (/^https?:\/\//i.test(visibleText)) {
      try {
        const displayed = new URL(visibleText);
        if (cleanHost(displayed.hostname) !== cleanHost(destination.hostname)) {
          reasons.push("displayed address does not match destination");
        }
      } catch {
        reasons.push("displayed address is malformed");
      }
    }

    if (hasExternalRedirectParameter(destination)) {
      reasons.push("link includes another website address");
    }
    const simulatedDemoShortener = Boolean(
      anchor.closest("[data-demo-email]") &&
      anchor.dataset.demoShortenerHost &&
      SHORTENER_HOSTS.has(cleanHost(anchor.dataset.demoShortenerHost)),
    );
    if (SHORTENER_HOSTS.has(cleanHost(destination.hostname)) || simulatedDemoShortener) {
      reasons.push("uses a known link shortener");
    }

    return reasons;
  }

  globalThis.EmailLinkWarningLinkRules = { getReasons };
})();

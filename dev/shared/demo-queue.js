(() => {
  // localStorage lets the fake inbox and portal share demo requests in one browser profile.
  const STORAGE_KEY = "email-warning-demo-review-queue";

  function createId() {
    return globalThis.crypto?.randomUUID?.() || `review-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function read() {
    // Ignore malformed saved data and add IDs to older demo requests when needed.
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      let needsSave = false;
      const requests = saved
        .filter((request) => request && typeof request === "object")
        .map((request) => {
          if (request.id) return request;
          needsSave = true;
          return { ...request, id: createId() };
        });
      if (needsSave) write(requests);
      return requests;
    } catch {
      return [];
    }
  }

  function write(requests) {
    if (!Array.isArray(requests)) throw new TypeError("Queue must be an array.");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  }

  function add(request) {
    // New requests appear first so the most recent item is easy to find.
    if (!request || typeof request !== "object") throw new TypeError("Request is required.");
    const requests = read();
    requests.unshift({ ...request, id: createId() });
    write(requests);
  }

  function clear() {
    localStorage.removeItem(STORAGE_KEY);
  }

  globalThis.EmailWarningDemoQueue = { STORAGE_KEY, read, write, add, clear };
})();

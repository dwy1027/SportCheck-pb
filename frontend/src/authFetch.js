const API_MARKERS = [
  "/SportCheck/backend/api/",
  "/sportcheck/backend/api/",
];

function isSportCheckApi(url) {
  return API_MARKERS.some((marker) => url.includes(marker));
}

export function installAuthFetch() {
  if (typeof window === "undefined" || window.__sportcheckAuthFetchInstalled) {
    return;
  }

  const originalFetch = window.fetch.bind(window);

  window.fetch = (input, init = {}) => {
    const url = typeof input === "string" ? input : input?.url || "";
    if (!isSportCheckApi(url)) {
      return originalFetch(input, init);
    }

    const headers = new Headers(
      init.headers || (typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined)
    );
    const token = localStorage.getItem("sportcheck_token");
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return originalFetch(input, { ...init, headers });
  };

  window.__sportcheckAuthFetchInstalled = true;
}

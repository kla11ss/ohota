export const COOKIE_CONSENT_NAME = "velikovskoe_cookie_consent";
export const COOKIE_CONSENT_VALUES = Object.freeze({
  all: "all",
  necessary: "necessary",
});

const VALID_CONSENT_VALUES = new Set(Object.values(COOKIE_CONSENT_VALUES));

export function readCookieConsent(cookieString = globalThis.document?.cookie ?? "") {
  const prefix = `${COOKIE_CONSENT_NAME}=`;
  const storedCookie = cookieString
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));

  if (!storedCookie) return null;

  try {
    const value = decodeURIComponent(storedCookie.slice(prefix.length));
    return VALID_CONSENT_VALUES.has(value) ? value : null;
  } catch {
    return null;
  }
}

export function buildCookieConsentCookie(value, {
  days = 365,
  now = new Date(),
  secure = globalThis.location?.protocol === "https:",
} = {}) {
  if (!VALID_CONSENT_VALUES.has(value)) {
    throw new TypeError("Unknown cookie consent value");
  }

  const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const attributes = [
    `${COOKIE_CONSENT_NAME}=${encodeURIComponent(value)}`,
    "Path=/",
    `Expires=${expiresAt.toUTCString()}`,
    "SameSite=Lax",
  ];

  if (secure) attributes.push("Secure");
  return attributes.join("; ");
}

export function writeCookieConsent(value) {
  if (!globalThis.document) return;
  globalThis.document.cookie = buildCookieConsentCookie(value);
}

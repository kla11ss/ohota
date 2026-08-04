import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCookieConsentCookie,
  COOKIE_CONSENT_NAME,
  readCookieConsent,
} from "../src/cookies.js";

test("reads a supported consent value from a cookie string", () => {
  assert.equal(
    readCookieConsent(`theme=dark; ${COOKIE_CONSENT_NAME}=necessary; session=1`),
    "necessary",
  );
});

test("ignores missing, malformed and unsupported consent values", () => {
  assert.equal(readCookieConsent("theme=dark"), null);
  assert.equal(readCookieConsent(`${COOKIE_CONSENT_NAME}=unknown`), null);
  assert.equal(readCookieConsent(`${COOKIE_CONSENT_NAME}=%E0%A4%A`), null);
});

test("builds a secure first-party consent cookie", () => {
  const cookie = buildCookieConsentCookie("all", {
    days: 365,
    now: new Date("2026-08-04T00:00:00.000Z"),
    secure: true,
  });

  assert.match(cookie, new RegExp(`^${COOKIE_CONSENT_NAME}=all;`));
  assert.match(cookie, /Path=\//);
  assert.match(cookie, /Expires=Wed, 04 Aug 2027 00:00:00 GMT/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure$/);
});

test("rejects unknown consent values", () => {
  assert.throws(() => buildCookieConsentCookie("advertising"), TypeError);
});

const VPS_API_ORIGIN = "https://velikovskoe.oleggo7g.beget.tech";
const PROXY_SECRET_PATTERN = /^[A-Za-z0-9_-]{32,256}$/;
const CLIENT_ADDRESS_PATTERN = /^[0-9a-f:.]{2,64}$/i;
const ALLOWED_API_PATHS = new Set([
  "/api/availability",
  "/api/availability-check",
  "/api/availability/check",
  "/api/booking-request",
  "/api/health",
  "/api/trip-request",
]);

function configuredSecret(environment) {
  const secret = environment?.SITES_PROXY_SECRET?.trim();
  return PROXY_SECRET_PATTERN.test(secret ?? "")
    && !secret.toLowerCase().startsWith("replace-with-")
    ? secret
    : null;
}

function upstreamHeaders(request, secret) {
  const headers = new Headers(request.headers);
  for (const name of [
    "authorization",
    "cf-connecting-ip",
    "cf-ray",
    "cf-visitor",
    "cookie",
    "forwarded",
    "host",
    "x-forwarded-for",
    "x-real-ip",
    "x-velikovskoe-client-ip",
    "x-velikovskoe-proxy-secret",
  ]) {
    headers.delete(name);
  }

  const clientAddress = request.headers.get("cf-connecting-ip")?.trim();
  if (CLIENT_ADDRESS_PATTERN.test(clientAddress ?? "")) {
    headers.set("x-velikovskoe-client-ip", clientAddress);
  }
  headers.set("x-velikovskoe-proxy-secret", secret);
  return headers;
}

export function createSitesWorker({
  apiOrigin = VPS_API_ORIGIN,
  fetchImpl = fetch,
} = {}) {
  return {
    async fetch(request, environment) {
      const requestUrl = new URL(request.url);
      if (!requestUrl.pathname.startsWith("/api/")) {
        return environment?.ASSETS?.fetch(request)
          ?? new Response("Not found", { status: 404 });
      }
      if (!ALLOWED_API_PATHS.has(requestUrl.pathname)) {
        return Response.json({ error: "Not found" }, { status: 404 });
      }

      const secret = configuredSecret(environment);
      if (!secret) {
        return Response.json({ error: "API proxy is not configured" }, { status: 503 });
      }

      const upstreamUrl = new URL(`${requestUrl.pathname}${requestUrl.search}`, apiOrigin);
      const upstreamRequest = new Request(upstreamUrl, {
        method: request.method,
        headers: upstreamHeaders(request, secret),
        body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
        redirect: "manual",
      });
      return fetchImpl(upstreamRequest);
    },
  };
}

export default createSitesWorker();

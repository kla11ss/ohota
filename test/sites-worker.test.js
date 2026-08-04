import test from "node:test";
import assert from "node:assert/strict";

import { createSitesWorker } from "../worker/sites-worker.js";

const SITES_PROXY_SECRET = "s".repeat(48);

test("Sites worker proxies only public API routes and signs the visitor address", async () => {
  let upstreamRequest;
  const worker = createSitesWorker({
    apiOrigin: "https://api.example.test",
    fetchImpl: async (request) => {
      upstreamRequest = request;
      return Response.json({ ok: true });
    },
  });

  const response = await worker.fetch(new Request(
    "https://site.example.test/api/availability?from=2026-08-05&to=2026-08-06",
    {
      headers: {
        "cf-connecting-ip": "203.0.113.90",
        "x-forwarded-for": "198.51.100.200",
      },
    },
  ), { SITES_PROXY_SECRET });

  assert.equal(response.status, 200);
  assert.equal(upstreamRequest.url, "https://api.example.test/api/availability?from=2026-08-05&to=2026-08-06");
  assert.equal(upstreamRequest.headers.get("x-velikovskoe-client-ip"), "203.0.113.90");
  assert.equal(upstreamRequest.headers.get("x-velikovskoe-proxy-secret"), SITES_PROXY_SECRET);
  assert.equal(upstreamRequest.headers.has("x-forwarded-for"), false);
  assert.equal(upstreamRequest.headers.has("cf-connecting-ip"), false);
});

test("Sites worker fails closed without its proxy secret", async () => {
  let contacted = false;
  const worker = createSitesWorker({
    fetchImpl: async () => {
      contacted = true;
      return new Response();
    },
  });
  const response = await worker.fetch(
    new Request("https://site.example.test/api/trip-request", { method: "POST", body: "{}" }),
    {},
  );

  assert.equal(response.status, 503);
  assert.equal(contacted, false);
});

test("Sites worker rejects private API routes and delegates assets", async () => {
  const worker = createSitesWorker();
  const forbidden = await worker.fetch(
    new Request("https://site.example.test/api/telegram-webhook", { method: "POST", body: "{}" }),
    { SITES_PROXY_SECRET },
  );
  assert.equal(forbidden.status, 404);

  const assetRequest = new Request("https://site.example.test/gallery");
  const assetResponse = await worker.fetch(assetRequest, {
    ASSETS: { fetch: async () => new Response("site shell") },
  });
  assert.equal(await assetResponse.text(), "site shell");
});

import test from "node:test";
import assert from "node:assert/strict";

import { pollTelegramBatch, prepareTelegramPolling } from "../server/telegram-poller.js";

const ENVIRONMENT = {
  TELEGRAM_BOT_TOKEN: "test-token",
  TELEGRAM_WEBHOOK_SECRET: "w".repeat(32),
};

function telegramResponse(result, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return status >= 200 && status < 300
        ? { ok: true, result }
        : { ok: false, description: "test error" };
    },
  };
}

test("prepareTelegramPolling removes the webhook without discarding queued updates", async () => {
  const calls = [];
  await prepareTelegramPolling({
    environment: ENVIRONMENT,
    fetchImpl: async (url, options) => {
      calls.push({ url, payload: JSON.parse(options.body) });
      return telegramResponse(true);
    },
  });

  assert.match(calls[0].url, /\/deleteWebhook$/);
  assert.deepEqual(calls[0].payload, { drop_pending_updates: false });
});

test("pollTelegramBatch processes callback updates and advances the offset", async () => {
  const processed = [];
  let requestedPayload;
  const result = await pollTelegramBatch({
    offset: 40,
    environment: ENVIRONMENT,
    fetchImpl: async (url, options) => {
      assert.match(url, /\/getUpdates$/);
      requestedPayload = JSON.parse(options.body);
      return telegramResponse([
        { update_id: 41, callback_query: { id: "first" } },
        { update_id: 44, callback_query: { id: "second" } },
      ]);
    },
    processUpdate: async (update, secret, environment, options) => {
      processed.push({ update, secret, environment, hasFetch: typeof options.fetchImpl === "function" });
      return { ok: true, status: 200, body: { ok: true } };
    },
  });

  assert.deepEqual(requestedPayload, {
    offset: 40,
    timeout: 25,
    allowed_updates: ["callback_query"],
  });
  assert.equal(processed.length, 2);
  assert.equal(processed[0].secret, ENVIRONMENT.TELEGRAM_WEBHOOK_SECRET);
  assert.equal(processed[0].environment, ENVIRONMENT);
  assert.equal(processed[0].hasFetch, true);
  assert.deepEqual(result, { nextOffset: 45, processed: 2 });
});

test("pollTelegramBatch retries an update after a server-side processing failure", async () => {
  await assert.rejects(
    pollTelegramBatch({
      environment: ENVIRONMENT,
      fetchImpl: async () => telegramResponse([
        { update_id: 50, callback_query: { id: "retry" } },
      ]),
      processUpdate: async () => ({ ok: false, status: 502, body: { error: "temporary" } }),
    }),
    /processing failed with status 502/,
  );
});

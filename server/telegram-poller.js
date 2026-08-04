import path from "node:path";
import { pathToFileURL } from "node:url";

import { processTelegramWebhook } from "./telegram-webhook.js";

const TELEGRAM_API_ROOT = "https://api.telegram.org";
const LONG_POLL_SECONDS = 25;
const REQUEST_TIMEOUT_MS = 35_000;

function requiredToken(environment) {
  const token = environment.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  return token;
}

function requestSignal(signal) {
  const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
}

async function callTelegram(method, payload, {
  environment = process.env,
  fetchImpl = fetch,
  signal,
} = {}) {
  const token = requiredToken(environment);
  const response = await fetchImpl(`${TELEGRAM_API_ROOT}/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: requestSignal(signal),
  });

  let body = null;
  try {
    body = await response.json();
  } catch {
    // A proxy may return a non-JSON error page. Keep the public error generic.
  }

  if (!response.ok || body?.ok !== true) {
    throw new Error(`Telegram ${method} failed with HTTP ${response.status ?? "error"}`);
  }
  return body.result;
}

export async function prepareTelegramPolling(options = {}) {
  await callTelegram("deleteWebhook", { drop_pending_updates: false }, options);
}

export async function pollTelegramBatch({
  offset = 0,
  environment = process.env,
  fetchImpl = fetch,
  processUpdate = processTelegramWebhook,
  signal,
} = {}) {
  const updates = await callTelegram("getUpdates", {
    offset,
    timeout: LONG_POLL_SECONDS,
    allowed_updates: ["callback_query"],
  }, { environment, fetchImpl, signal });

  if (!Array.isArray(updates)) throw new Error("Telegram getUpdates returned an invalid result");

  let nextOffset = offset;
  let processed = 0;
  for (const update of updates) {
    if (!Number.isSafeInteger(update?.update_id)) {
      throw new Error("Telegram update has an invalid update_id");
    }

    const result = await processUpdate(
      update,
      environment.TELEGRAM_WEBHOOK_SECRET,
      environment,
      { fetchImpl },
    );
    if (!result?.ok && Number(result?.status) >= 500) {
      throw new Error(`Telegram callback processing failed with status ${result.status}`);
    }

    nextOffset = Math.max(nextOffset, update.update_id + 1);
    processed += 1;
  }

  return { nextOffset, processed };
}

function wait(delayMs, signal) {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve();
      return;
    }
    const timer = setTimeout(resolve, delayMs);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });
}

export async function runTelegramPoller({
  environment = process.env,
  fetchImpl = fetch,
  processUpdate = processTelegramWebhook,
  signal,
} = {}) {
  await prepareTelegramPolling({ environment, fetchImpl, signal });
  console.log("Velikovskoe Telegram polling started");

  let offset = 0;
  let retryDelayMs = 1_000;
  while (!signal?.aborted) {
    try {
      const result = await pollTelegramBatch({
        offset,
        environment,
        fetchImpl,
        processUpdate,
        signal,
      });
      offset = result.nextOffset;
      retryDelayMs = 1_000;
    } catch (error) {
      if (signal?.aborted) break;
      console.error(error instanceof Error ? error.message : "Telegram polling failed");
      await wait(retryDelayMs, signal);
      retryDelayMs = Math.min(retryDelayMs * 2, 15_000);
    }
  }
}

const invokedModule = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : null;
if (invokedModule === import.meta.url) {
  const controller = new AbortController();
  process.once("SIGINT", () => controller.abort());
  process.once("SIGTERM", () => controller.abort());
  runTelegramPoller({ signal: controller.signal }).catch((error) => {
    console.error(error instanceof Error ? error.message : "Telegram poller failed to start");
    process.exitCode = 1;
  });
}

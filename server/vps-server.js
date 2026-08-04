import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { handleAvailability } from "../api/availability.js";
import { handleAvailabilityCheck } from "../api/availability-check.js";
import { handleBookingRequest } from "../api/booking-request.js";
import { handleTelegramWebhook } from "../api/telegram-webhook.js";
import { handleTripRequest } from "../api/trip-request.js";

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(moduleDirectory, "..");
const defaultPublicDirectory = path.join(workspaceRoot, "dist");

const apiHandlers = new Map([
  ["/api/availability", handleAvailability],
  ["/api/availability-check", handleAvailabilityCheck],
  ["/api/availability/check", handleAvailabilityCheck],
  ["/api/booking-request", handleBookingRequest],
  ["/api/telegram-webhook", handleTelegramWebhook],
  ["/api/trip-request", handleTripRequest],
]);

const contentTypes = new Map([
  [".avif", "image/avif"],
  [".css", "text/css; charset=utf-8"],
  [".gif", "image/gif"],
  [".htm", "text/html; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".map", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".webp", "image/webp"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
]);

function setCommonHeaders(response) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
}

function sendJson(response, statusCode, body) {
  const payload = JSON.stringify(body);
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Length", Buffer.byteLength(payload));
  response.end(payload);
}

function safePublicPath(publicDirectory, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (decodedPath.includes("\0") || decodedPath.split("/").includes("..")) return null;
  const relativePath = decodedPath.replace(/^\/+/, "");
  const resolvedPath = path.resolve(publicDirectory, relativePath);
  const relativeResolvedPath = path.relative(publicDirectory, resolvedPath);
  if (relativeResolvedPath.startsWith("..") || path.isAbsolute(relativeResolvedPath)) return null;
  return resolvedPath;
}

async function existingFile(filePath) {
  try {
    const details = await stat(filePath);
    return details.isFile() ? details : null;
  } catch {
    return null;
  }
}

async function serveFile(request, response, filePath, details) {
  const extension = path.extname(filePath).toLowerCase();
  const isHtml = extension === ".html" || extension === ".htm";
  const isHashedAsset = filePath.includes(`${path.sep}assets${path.sep}`);

  response.statusCode = 200;
  response.setHeader("Content-Type", contentTypes.get(extension) ?? "application/octet-stream");
  response.setHeader("Content-Length", details.size);
  response.setHeader(
    "Cache-Control",
    isHtml
      ? "no-cache"
      : isHashedAsset
        ? "public, max-age=31536000, immutable"
        : "public, max-age=604800",
  );

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  const stream = createReadStream(filePath);
  stream.on("error", () => {
    if (!response.headersSent) sendJson(response, 500, { error: "Internal server error" });
    else response.destroy();
  });
  stream.pipe(response);
}

export function createVpsRequestHandler(options = {}) {
  const publicDirectory = path.resolve(options.publicDirectory ?? defaultPublicDirectory);

  return async function vpsRequestHandler(request, response) {
    setCommonHeaders(response);

    let requestUrl;
    try {
      requestUrl = new URL(request.url ?? "/", "http://localhost");
    } catch {
      sendJson(response, 400, { error: "Bad request" });
      return;
    }

    if (requestUrl.pathname === "/api/health") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.setHeader("Allow", "GET, HEAD");
        sendJson(response, 405, { error: "Method not allowed" });
        return;
      }
      sendJson(response, 200, { ok: true });
      return;
    }

    const apiHandler = apiHandlers.get(requestUrl.pathname);
    if (apiHandler) {
      try {
        await apiHandler(request, response);
      } catch {
        if (!response.headersSent) sendJson(response, 500, { error: "Internal server error" });
        else response.destroy();
      }
      return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      response.setHeader("Allow", "GET, HEAD");
      sendJson(response, 405, { error: "Method not allowed" });
      return;
    }

    const requestedFile = safePublicPath(publicDirectory, requestUrl.pathname);
    if (!requestedFile) {
      sendJson(response, 400, { error: "Bad request" });
      return;
    }

    const directFile = await existingFile(requestedFile);
    if (directFile) {
      await serveFile(request, response, requestedFile, directFile);
      return;
    }

    const indexPath = path.join(publicDirectory, "index.html");
    const indexFile = await existingFile(indexPath);
    if (!indexFile) {
      sendJson(response, 503, { error: "Site build is unavailable" });
      return;
    }
    await serveFile(request, response, indexPath, indexFile);
  };
}

export function startVpsServer(options = {}) {
  const host = options.host ?? process.env.HOST ?? "127.0.0.1";
  const port = Number(options.port ?? process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  const requestHandler = createVpsRequestHandler(options);
  const server = createServer((request, response) => {
    requestHandler(request, response).catch(() => {
      if (!response.headersSent) sendJson(response, 500, { error: "Internal server error" });
      else response.destroy();
    });
  });
  server.headersTimeout = 15_000;
  server.requestTimeout = 30_000;
  server.keepAliveTimeout = 5_000;

  server.listen(port, host, () => {
    console.log(`Velikovskoe server listening on http://${host}:${port}`);
  });

  const stop = () => server.close(() => process.exit(0));
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  return server;
}

const invokedModule = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : null;
if (invokedModule === import.meta.url) startVpsServer();

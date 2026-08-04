import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

import { createVpsRequestHandler } from "../server/vps-server.js";

let publicDirectory;
let server;
let origin;

before(async () => {
  publicDirectory = await mkdtemp(path.join(os.tmpdir(), "velikovskoe-vps-"));
  await mkdir(path.join(publicDirectory, "assets"));
  await writeFile(path.join(publicDirectory, "index.html"), "<!doctype html><title>Velikovskoe</title>");
  await writeFile(path.join(publicDirectory, "assets", "app.js"), "console.log('ok')");

  const handler = createVpsRequestHandler({ publicDirectory });
  server = createServer((request, response) => handler(request, response));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await rm(publicDirectory, { recursive: true, force: true });
});

test("VPS server exposes a minimal health endpoint", async () => {
  const response = await fetch(`${origin}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("VPS server returns the SPA entry for client-side routes", async () => {
  const response = await fetch(`${origin}/stay`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Velikovskoe/);
  assert.equal(response.headers.get("cache-control"), "no-cache");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
});

test("VPS server gives hashed assets immutable caching", async () => {
  const response = await fetch(`${origin}/assets/app.js`);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "console.log('ok')");
  assert.equal(response.headers.get("cache-control"), "public, max-age=31536000, immutable");
});

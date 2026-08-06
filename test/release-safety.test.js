import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { localDevHost } from "../vite.config.mjs";

const packageJson = JSON.parse(
  await readFile(new URL("../package.json", import.meta.url), "utf8"),
);

test("local development defaults to loopback", () => {
  assert.equal(localDevHost, "127.0.0.1");
});

test("the patched Vite release is pinned", () => {
  assert.equal(packageJson.dependencies.vite, "6.4.3");
});

test("legacy provisioning commands are not exposed under production names", () => {
  for (const command of ["setup:telegram", "setup:database", "migrate:database"]) {
    assert.equal(Object.hasOwn(packageJson.scripts, command), false);
  }
});

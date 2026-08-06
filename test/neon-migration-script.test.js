import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("existing Neon database has a dedicated typed-room migration command", async () => {
  const [packageJson, script] = await Promise.all([
    readFile(new URL("../package.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../scripts/migrate-neon.mjs", import.meta.url), "utf8"),
  ]);

  assert.equal(
    packageJson.scripts["legacy:migrate:database"],
    "node --env-file=.env scripts/migrate-neon.mjs",
  );
  assert.match(script, /NEON_OWNER_DATABASE_URL/);
  assert.match(script, /202608040001_typed_room_inventory\.sql/);
  assert.match(script, /booking-app-role\.sql/);
  assert.match(script, /active_typed_rooms !== 5/);
  assert.doesNotMatch(script, /console\.log\([^\n]*(?:DATABASE_URL|ownerDatabaseUrl|runtimeDatabaseUrl)/);
});

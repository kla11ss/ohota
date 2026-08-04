import { readFile } from "node:fs/promises";
import path from "node:path";

import postgres from "postgres";

const source = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (!source) throw new Error("Usage: node import-booking-history.mjs <source.json>");

const document = JSON.parse(await readFile(source, "utf8"));
if (
  document?.version !== 1
  || !Array.isArray(document.requests)
  || !Array.isArray(document.allocations)
  || document.requests.length > 10_000
  || document.allocations.length > 100_000
) {
  throw new Error("Unsupported or invalid booking history export");
}

const connection = process.env.IMPORT_DATABASE_URL?.trim() || {
  host: "/var/run/postgresql",
  database: "velikovskoe",
  username: "postgres",
};
const sql = postgres(connection, {
  max: 1,
  prepare: false,
  connect_timeout: 30,
  idle_timeout: 10,
});

const requestColumns = [
  "id",
  "request_key",
  "metadata_hash",
  "stay_id",
  "unit_count",
  "selected_unit_ids",
  "room_quantities",
  "check_in",
  "check_out",
  "nights",
  "adults",
  "children",
  "capacity",
  "nightly_rate",
  "estimated_total",
  "status",
  "telegram_chat_id",
  "telegram_message_id",
  "telegram_topic_id",
  "telegram_routing_claim_token",
  "telegram_routing_claimed_at",
  "notification_error",
  "notified_at",
  "status_changed_at",
  "status_changed_by_telegram_user_id",
  "created_at",
  "updated_at",
];

try {
  await sql.begin(async (transaction) => {
    if (document.requests.length > 0) {
      await transaction`
        insert into public.booking_requests ${transaction(document.requests, ...requestColumns)}
        on conflict (id) do nothing
      `;
    }
    if (document.allocations.length > 0) {
      await transaction`
        insert into public.booking_allocations ${transaction(
    document.allocations,
    "request_id",
    "unit_id",
  )}
        on conflict (request_id, unit_id) do nothing
      `;
    }
  });
  console.log(
    `Imported up to ${document.requests.length} booking requests and ${document.allocations.length} allocations.`,
  );
} finally {
  await sql.end({ timeout: 2 }).catch(() => {});
}

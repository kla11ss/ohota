import { writeFile } from "node:fs/promises";
import path from "node:path";

import postgres from "postgres";

const destination = process.argv[2] ? path.resolve(process.argv[2]) : null;
if (!destination) throw new Error("Usage: node export-booking-history.mjs <destination.json>");

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) throw new Error("DATABASE_URL is required");

const sql = postgres(databaseUrl, {
  max: 1,
  prepare: false,
  connect_timeout: 30,
  idle_timeout: 10,
});

try {
  const requests = await sql`
    select
      id,
      request_key,
      metadata_hash,
      stay_id,
      unit_count,
      selected_unit_ids,
      room_quantities,
      check_in,
      check_out,
      nights,
      adults,
      children,
      capacity,
      nightly_rate,
      estimated_total,
      status,
      telegram_chat_id,
      telegram_message_id,
      telegram_topic_id,
      telegram_routing_claim_token,
      telegram_routing_claimed_at,
      notification_error,
      notified_at,
      status_changed_at,
      status_changed_by_telegram_user_id,
      created_at,
      updated_at
    from public.booking_requests
    order by created_at, id
  `;
  const allocations = await sql`
    select request_id, unit_id
      from public.booking_allocations
     order by request_id, unit_id
  `;

  await writeFile(
    destination,
    `${JSON.stringify({ version: 1, requests, allocations })}\n`,
    { encoding: "utf8", mode: 0o600 },
  );
  console.log(`Exported ${requests.length} booking requests and ${allocations.length} allocations.`);
} finally {
  await sql.end({ timeout: 2 }).catch(() => {});
}

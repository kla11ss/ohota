import { readFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

const workspaceRoot = path.resolve(import.meta.dirname, "..");
const typedRoomsMigrationPath = path.join(
  workspaceRoot,
  "supabase",
  "migrations",
  "202608040001_typed_room_inventory.sql",
);
const rolePath = path.join(workspaceRoot, "database", "booking-app-role.sql");

const ownerDatabaseUrl = process.env.NEON_OWNER_DATABASE_URL?.trim();
const runtimeDatabaseUrl = process.env.DATABASE_URL?.trim();

if (!ownerDatabaseUrl) {
  throw new Error("NEON_OWNER_DATABASE_URL is required in .env for database migration");
}
if (!runtimeDatabaseUrl) {
  throw new Error("DATABASE_URL is required in .env for runtime verification");
}

function secureDatabaseUrl(value) {
  const url = new URL(value);
  url.searchParams.delete("channel_binding");
  url.searchParams.set("sslmode", "require");
  return url.toString();
}

const owner = postgres(secureDatabaseUrl(ownerDatabaseUrl), {
  max: 1,
  prepare: false,
  connect_timeout: 45,
  idle_timeout: 20,
});
const runtime = postgres(secureDatabaseUrl(runtimeDatabaseUrl), {
  max: 1,
  prepare: false,
  connect_timeout: 45,
  idle_timeout: 20,
});

try {
  const [ownerState] = await owner`
    select
      current_user as role,
      has_schema_privilege(current_user, 'public', 'CREATE') as can_migrate,
      to_regclass('public.booking_requests') is not null as booking_requests_exist,
      to_regclass('public.booking_units') is not null as booking_units_exist
  `;

  if (
    ownerState.role === "booking_app"
    || !ownerState.can_migrate
    || !ownerState.booking_requests_exist
    || !ownerState.booking_units_exist
  ) {
    throw new Error("NEON_OWNER_DATABASE_URL must use the project owner role for the existing booking database");
  }

  const [migrationSql, roleSql] = await Promise.all([
    readFile(typedRoomsMigrationPath, "utf8"),
    readFile(rolePath, "utf8"),
  ]);

  // The migration and role files own their transactions and are idempotent.
  await owner.unsafe(migrationSql);
  await owner.unsafe(roleSql);

  const [schemaState] = await owner`
    select
      to_regprocedure(
        'public.check_booking_availability(text,smallint,text[],jsonb,date,date)'
      ) is not null as typed_check_function,
      to_regprocedure(
        'public.confirm_booking_request(uuid,bigint)'
      ) is not null as confirm_function,
      exists (
        select 1
          from information_schema.columns
         where table_schema = 'public'
           and table_name = 'booking_requests'
           and column_name = 'room_quantities'
      ) as room_quantities_column,
      (select count(*)::integer
         from public.booking_units
        where stay_id = 'hotel-room' and active and room_type is not null
      ) as active_typed_rooms,
      not exists (
        select 1 from public.booking_units where id = 'hotel-room-6' and active
      ) as legacy_room_disabled
  `;

  const [runtimeCheck] = await runtime`
    select * from public.check_booking_availability(
      'hotel-room'::text,
      1::smallint,
      '{}'::text[],
      '{"double":1,"twin":0,"triple":0}'::jsonb,
      current_date,
      current_date + 1
    )
  `;

  if (
    !schemaState.typed_check_function
    || !schemaState.confirm_function
    || !schemaState.room_quantities_column
    || schemaState.active_typed_rooms !== 5
    || !schemaState.legacy_room_disabled
    || typeof runtimeCheck.available !== "boolean"
  ) {
    throw new Error("Typed-room migration verification failed");
  }

  console.log("Neon booking database migration completed.");
  console.log("Active typed rooms: 5");
  console.log("Runtime availability check: ready");
} finally {
  await Promise.all([
    owner.end({ timeout: 2 }).catch(() => {}),
    runtime.end({ timeout: 2 }).catch(() => {}),
  ]);
}

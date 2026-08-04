begin;

alter table public.booking_units
  add column if not exists room_type text;

alter table public.booking_requests
  add column if not exists room_quantities jsonb;

update public.booking_units
   set room_type = case id
         when 'hotel-room-1' then 'double'
         when 'hotel-room-2' then 'twin'
         when 'hotel-room-3' then 'twin'
         when 'hotel-room-4' then 'triple'
         when 'hotel-room-5' then 'triple'
         else null
       end,
       label = case id
         when 'hotel-room-1' then 'Номер с одной двуспальной кроватью'
         when 'hotel-room-2' then 'Номер с двумя односпальными кроватями № 1'
         when 'hotel-room-3' then 'Номер с двумя односпальными кроватями № 2'
         when 'hotel-room-4' then 'Номер с тремя односпальными кроватями № 1'
         when 'hotel-room-5' then 'Номер с тремя односпальными кроватями № 2'
         else label
       end,
       capacity = case
         when id in ('hotel-room-4', 'hotel-room-5') then 3
         when id like 'hotel-room-%' then 2
         else capacity
       end,
       nightly_rate = case when id like 'hotel-room-%' then 6500 else nightly_rate end,
       active = case when id = 'hotel-room-6' then false else active end
 where stay_id = 'hotel-room';

do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_constraint
     where conname = 'booking_units_room_type_check'
       and conrelid = 'public.booking_units'::regclass
  ) then
    alter table public.booking_units
      add constraint booking_units_room_type_check check (
        (stay_id = 'hotel-room' and (room_type in ('double', 'twin', 'triple') or not active))
        or (stay_id <> 'hotel-room' and room_type is null)
      );
  end if;

  if not exists (
    select 1 from pg_catalog.pg_constraint
     where conname = 'booking_requests_room_quantities_check'
       and conrelid = 'public.booking_requests'::regclass
  ) then
    alter table public.booking_requests
      add constraint booking_requests_room_quantities_check check (
        room_quantities is null
        or (
          stay_id = 'hotel-room'
          and jsonb_typeof(room_quantities) = 'object'
          and room_quantities ?& array['double', 'twin', 'triple']
          and room_quantities - 'double' - 'twin' - 'triple' = '{}'::jsonb
          and (room_quantities ->> 'double') ~ '^[0-9]+$'
          and (room_quantities ->> 'twin') ~ '^[0-9]+$'
          and (room_quantities ->> 'triple') ~ '^[0-9]+$'
          and (room_quantities ->> 'double')::integer between 0 and 1
          and (room_quantities ->> 'twin')::integer between 0 and 2
          and (room_quantities ->> 'triple')::integer between 0 and 2
          and (
            (room_quantities ->> 'double')::integer
            + (room_quantities ->> 'twin')::integer
            + (room_quantities ->> 'triple')::integer
          ) = unit_count
          and unit_count between 1 and 5
        )
      );
  end if;
end;
$$;

drop function if exists public.booking_availability(date, date);

create function public.booking_availability(
  p_from date,
  p_to date
)
returns table (
  night_date date,
  unit_id text,
  stay_id text,
  room_type text,
  available boolean
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, extensions
as $$
begin
  if p_from is null or p_to is null or p_to <= p_from then
    raise exception using errcode = '22023', message = 'invalid_availability_range';
  end if;

  if p_to - p_from > 400 then
    raise exception using errcode = '22023', message = 'availability_range_too_large';
  end if;

  return query
  select
    days.day_start::date,
    units.id,
    units.stay_id,
    units.room_type,
    not exists (
      select 1
        from public.booking_allocations allocations
       where allocations.unit_id = units.id
         and allocations.stay_period && daterange(
           days.day_start::date,
           days.day_start::date + 1,
           '[)'
         )
    )
  from generate_series(
    p_from::timestamp,
    (p_to - 1)::timestamp,
    interval '1 day'
  ) as days(day_start)
  cross join public.booking_units units
  where units.active
  order by days.day_start, units.stay_id, units.sort_order;
end;
$$;

create or replace function public.check_booking_availability(
  p_stay_id text,
  p_unit_count smallint,
  p_selected_unit_ids text[],
  p_room_quantities jsonb,
  p_check_in date,
  p_check_out date
)
returns table (
  available boolean,
  result_code text,
  available_unit_ids text[]
)
language plpgsql
stable
security definer
set search_path = pg_catalog, public, extensions
as $$
declare
  normalized_unit_ids text[] := coalesce(p_selected_unit_ids, '{}'::text[]);
  target_unit_ids text[];
  free_unit_ids text[] := '{}'::text[];
  booking_period daterange;
  requested_double integer := 0;
  requested_twin integer := 0;
  requested_triple integer := 0;
  free_double integer := 0;
  free_twin integer := 0;
  free_triple integer := 0;
  is_available boolean := false;
begin
  if p_check_in is null or p_check_out is null or p_check_out <= p_check_in then
    raise exception using errcode = '22023', message = 'invalid_booking_range';
  end if;

  if p_stay_id = 'hotel-room' then
    if cardinality(normalized_unit_ids) <> 0 or p_unit_count not between 1 and 5 then
      raise exception using errcode = '22023', message = 'invalid_hotel_selection';
    end if;

    if p_room_quantities is not null then
      if jsonb_typeof(p_room_quantities) <> 'object'
         or not (p_room_quantities ?& array['double', 'twin', 'triple'])
         or p_room_quantities - 'double' - 'twin' - 'triple' <> '{}'::jsonb
         or (p_room_quantities ->> 'double') !~ '^[0-9]+$'
         or (p_room_quantities ->> 'twin') !~ '^[0-9]+$'
         or (p_room_quantities ->> 'triple') !~ '^[0-9]+$' then
        raise exception using errcode = '22023', message = 'invalid_room_quantities';
      end if;

      requested_double := (p_room_quantities ->> 'double')::integer;
      requested_twin := (p_room_quantities ->> 'twin')::integer;
      requested_triple := (p_room_quantities ->> 'triple')::integer;
      if requested_double not between 0 and 1
         or requested_twin not between 0 and 2
         or requested_triple not between 0 and 2
         or requested_double + requested_twin + requested_triple <> p_unit_count then
        raise exception using errcode = '22023', message = 'invalid_room_quantities';
      end if;
    end if;
  elsif p_stay_id = 'cottage' then
    if p_unit_count <> 1
       or p_room_quantities is not null
       or normalized_unit_ids not in ('{}'::text[], array['cottage']::text[]) then
      raise exception using errcode = '22023', message = 'invalid_cottage_selection';
    end if;
    target_unit_ids := array['cottage']::text[];
  elsif p_stay_id = 'hunter-house' then
    if p_room_quantities is not null
       or p_unit_count not between 1 and 2
       or cardinality(normalized_unit_ids) <> p_unit_count
       or not (normalized_unit_ids <@ array['hunter-house-1', 'hunter-house-2']::text[]) then
      raise exception using errcode = '22023', message = 'invalid_hunter_house_selection';
    end if;
    target_unit_ids := normalized_unit_ids;
  else
    raise exception using errcode = '22023', message = 'unknown_stay_id';
  end if;

  booking_period := daterange(p_check_in, p_check_out, '[)');

  if p_stay_id = 'hotel-room' then
    select
      coalesce(array_agg(units.id order by units.sort_order)
        filter (where allocations.id is null), '{}'::text[]),
      count(*) filter (where allocations.id is null and units.room_type = 'double')::integer,
      count(*) filter (where allocations.id is null and units.room_type = 'twin')::integer,
      count(*) filter (where allocations.id is null and units.room_type = 'triple')::integer
      into free_unit_ids, free_double, free_twin, free_triple
      from public.booking_units units
      left join lateral (
        select allocation.id
          from public.booking_allocations allocation
         where allocation.unit_id = units.id
           and allocation.stay_period && booking_period
         limit 1
      ) allocations on true
     where units.stay_id = 'hotel-room'
       and units.active;

    is_available := case
      when p_room_quantities is null then cardinality(free_unit_ids) >= p_unit_count
      else free_double >= requested_double
        and free_twin >= requested_twin
        and free_triple >= requested_triple
    end;
  else
    select coalesce(array_agg(units.id order by units.sort_order)
      filter (where allocations.id is null), '{}'::text[])
      into free_unit_ids
      from public.booking_units units
      left join lateral (
        select allocation.id
          from public.booking_allocations allocation
         where allocation.unit_id = units.id
           and allocation.stay_period && booking_period
         limit 1
      ) allocations on true
     where units.id = any(target_unit_ids)
       and units.active;
    is_available := cardinality(free_unit_ids) >= p_unit_count;
  end if;

  return query
  select
    is_available,
    case when is_available then 'available'::text else 'conflict'::text end,
    free_unit_ids;
end;
$$;

create or replace function public.confirm_booking_request(
  p_request_id uuid,
  p_actor_telegram_user_id bigint default null
)
returns table (
  ok boolean,
  result_code text,
  request_status text,
  allocated_unit_ids text[]
)
language plpgsql
security definer
set search_path = pg_catalog, public, extensions
as $$
declare
  request_row public.booking_requests%rowtype;
  assigned_unit_ids text[] := '{}'::text[];
  booking_period daterange;
  requested_double integer := 0;
  requested_twin integer := 0;
  requested_triple integer := 0;
begin
  select * into request_row
    from public.booking_requests
   where id = p_request_id
   for update;

  if not found then
    return query select false, 'not_found'::text, null::text, '{}'::text[];
    return;
  end if;

  if request_row.status = 'confirmed' then
    select coalesce(array_agg(allocation.unit_id order by units.sort_order), '{}'::text[])
      into assigned_unit_ids
      from public.booking_allocations allocation
      join public.booking_units units on units.id = allocation.unit_id
     where allocation.request_id = request_row.id;
    return query select true, 'already_confirmed'::text, request_row.status, assigned_unit_ids;
    return;
  end if;

  if request_row.status <> 'pending' then
    return query select false, 'invalid_status'::text, request_row.status, '{}'::text[];
    return;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('booking-confirm:' || request_row.stay_id, 0));
  booking_period := daterange(request_row.check_in, request_row.check_out, '[)');

  if request_row.stay_id = 'hotel-room' and request_row.room_quantities is not null then
    requested_double := (request_row.room_quantities ->> 'double')::integer;
    requested_twin := (request_row.room_quantities ->> 'twin')::integer;
    requested_triple := (request_row.room_quantities ->> 'triple')::integer;

    select coalesce(array_agg(candidate.id order by candidate.sort_order), '{}'::text[])
      into assigned_unit_ids
      from (
        select
          units.id,
          units.sort_order,
          units.room_type,
          row_number() over (partition by units.room_type order by units.sort_order) as type_rank
        from public.booking_units units
        where units.stay_id = 'hotel-room'
          and units.active
          and not exists (
            select 1 from public.booking_allocations allocation
             where allocation.unit_id = units.id
               and allocation.stay_period && booking_period
          )
      ) candidate
     where (candidate.room_type = 'double' and candidate.type_rank <= requested_double)
        or (candidate.room_type = 'twin' and candidate.type_rank <= requested_twin)
        or (candidate.room_type = 'triple' and candidate.type_rank <= requested_triple);
  elsif request_row.stay_id = 'hotel-room' then
    select coalesce(array_agg(candidate.id order by candidate.sort_order), '{}'::text[])
      into assigned_unit_ids
      from (
        select units.id, units.sort_order
          from public.booking_units units
         where units.stay_id = 'hotel-room'
           and units.active
           and not exists (
             select 1 from public.booking_allocations allocation
              where allocation.unit_id = units.id
                and allocation.stay_period && booking_period
           )
         order by units.sort_order
         limit request_row.unit_count
      ) candidate;
  else
    select coalesce(array_agg(units.id order by units.sort_order), '{}'::text[])
      into assigned_unit_ids
      from public.booking_units units
     where units.active
       and units.id = any(
         case request_row.stay_id
           when 'cottage' then array['cottage']::text[]
           else request_row.selected_unit_ids
         end
       )
       and not exists (
         select 1 from public.booking_allocations allocation
          where allocation.unit_id = units.id
            and allocation.stay_period && booking_period
       );
  end if;

  if cardinality(assigned_unit_ids) <> request_row.unit_count then
    return query select false, 'conflict'::text, request_row.status, assigned_unit_ids;
    return;
  end if;

  begin
    insert into public.booking_allocations (request_id, unit_id, check_in, check_out)
    select request_row.id, selected_unit_id, request_row.check_in, request_row.check_out
      from unnest(assigned_unit_ids) as selected_unit_id;

    update public.booking_requests
       set status = 'confirmed',
           status_changed_at = now(),
           status_changed_by_telegram_user_id = p_actor_telegram_user_id,
           notification_error = null
     where id = request_row.id;
  exception
    when exclusion_violation or unique_violation then
      return query select false, 'conflict'::text, request_row.status, '{}'::text[];
      return;
  end;

  return query select true, 'confirmed'::text, 'confirmed'::text, assigned_unit_ids;
end;
$$;

comment on column public.booking_units.room_type is
  'Technical inventory type for active hotel rooms: double, twin, or triple.';
comment on column public.booking_requests.room_quantities is
  'Technical per-type room counts only; contains no guest or contact data.';

revoke execute on function public.booking_availability(date, date) from public;
revoke execute on function public.check_booking_availability(text, smallint, text[], jsonb, date, date) from public;
revoke execute on function public.confirm_booking_request(uuid, bigint) from public;

do $$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'booking_app') then
    execute 'grant select (room_quantities) on public.booking_requests to booking_app';
    execute 'grant insert (room_quantities) on public.booking_requests to booking_app';
    execute 'grant execute on function public.booking_availability(date, date) to booking_app';
    execute 'grant execute on function public.check_booking_availability(text, smallint, text[], jsonb, date, date) to booking_app';
    execute 'grant execute on function public.confirm_booking_request(uuid, bigint) to booking_app';
  end if;
end;
$$;

commit;

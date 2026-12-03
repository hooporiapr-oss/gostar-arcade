-- ══════════════════════════════════════════════════════════════════
-- GOSTAR ARCADE — one-time move tokens (cognogym.com → gostararcade.com)
-- Version 2.2 · Supabase project: reactific-licenses (sdaphocueugzfvjovuxd)
--
-- NOT APPLIED. Run in the Supabase SQL editor only with the owner's approval.
-- Additive only: one new table and two functions. No existing table,
-- function, row, policy or sign-in check is changed.
--
-- How it works: the old address stores this device's GAME data here and gets
-- back a random one-time token; only that token travels in the link. The new
-- address trades the token for the data once.
--   • token = 24 random bytes from pgcrypto (OpenSSL CSPRNG), 48 hex chars;
--     only its SHA-256 hash is stored
--   • works once: redemption is one atomic UPDATE ... WHERE used_at IS NULL
--     (row-locked), so two requests with the same token cannot both succeed
--   • expires 5 minutes after creation; the data is wiped when redeemed
--   • the server accepts only the game-data keys below — no names other than
--     the nickname already on the device, no access codes, no sessions
--   • rows older than 1 hour are deleted on every new move
--   • a global flood cap refuses new moves above 3000 in 10 minutes
--   • SECURITY DEFINER with an empty search_path: every name is schema-qualified,
--     so no object in another schema can be swapped in
--   • no access code, license or device table is read or written by either function
-- No sign-in session is ever stored: the player enters the access code once on
-- the new address, and the same device id is recognised (no extra slot).
-- ══════════════════════════════════════════════════════════════════

begin;

create table if not exists public.ga_moves (
  token_hash  text primary key,
  payload     jsonb,
  created_at  timestamptz not null default now(),
  used_at     timestamptz
);
create index if not exists ga_moves_created_at on public.ga_moves (created_at);

-- Not readable or writable from the browser: RLS on with no policies,
-- and no table privileges for the public roles.
alter table public.ga_moves enable row level security;
revoke all on table public.ga_moves from public, anon, authenticated;

create or replace function public.ga_move_put(p_payload jsonb)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  t text; k text; v jsonb; n int := 0;
  allowed constant text[] := array['gostar-device-id','gym-player','rs-lang','ga-records-v1',
                                   'ga-sound','dm-fortress-best','fortress-tones','ritnome-bpm'];
begin
  -- shape: {"v":2,"l":{key: "string value", ...}}
  if p_payload is null or jsonb_typeof(p_payload) <> 'object'
     or p_payload->>'v' is distinct from '2'
     or jsonb_typeof(p_payload->'l') is distinct from 'object' then
    raise exception 'bad payload';
  end if;
  if pg_column_size(p_payload) > 32768 then raise exception 'payload too large'; end if;
  for k, v in select e.key, e.value from pg_catalog.jsonb_each(p_payload->'l') e loop
    n := n + 1;
    if n > 200 then raise exception 'too many keys'; end if;
    if jsonb_typeof(v) <> 'string' then raise exception 'bad value'; end if;
    if not (k = any(allowed)
            or ((k like 'rv-%' or k like 'rct-%') and length(k) <= 120 and position('token' in lower(k)) = 0)) then
      raise exception 'key not allowed';
    end if;
  end loop;

  -- housekeeping: expired and used rows never linger
  delete from public.ga_moves where created_at < now() - interval '1 hour';
  -- flood cap
  if (select count(*) from public.ga_moves where created_at > now() - interval '10 minutes') >= 3000 then
    raise exception 'busy, try again';
  end if;

  t := encode(extensions.gen_random_bytes(24), 'hex');
  insert into public.ga_moves (token_hash, payload) values (encode(extensions.digest(t, 'sha256'), 'hex'), p_payload);
  return t;
end $$;

create or replace function public.ga_move_take(p_token text)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare p jsonb;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{48}$' then return null; end if;
  update public.ga_moves m
     set used_at = now(), payload = null                  -- single use: data wiped as it is handed over
    from (select token_hash, payload as old_payload from public.ga_moves
           where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
             and used_at is null
             and created_at > now() - interval '5 minutes'
           for update) x
   where m.token_hash = x.token_hash
     and m.used_at is null
  returning x.old_payload into p;
  return p;                                                -- null for unknown, used or expired tokens
end $$;

revoke all on function public.ga_move_put(jsonb) from public, anon, authenticated;
revoke all on function public.ga_move_take(text) from public, anon, authenticated;
grant execute on function public.ga_move_put(jsonb) to anon;
grant execute on function public.ga_move_take(text) to anon;

commit;

-- ── Checks to run right after (read-only) ──
--   select relrowsecurity from pg_class where relname = 'ga_moves';                     -- true
--   select count(*) from pg_policies where tablename = 'ga_moves';                     -- 0
--   select has_table_privilege('anon','public.ga_moves','select');                     -- false
--   select has_function_privilege('anon','public.ga_move_take(text)','execute');       -- true
--   select has_function_privilege('authenticated','public.ga_move_put(jsonb)','execute'); -- false

-- ── Rollback (removes everything this file added; touches nothing else) ──
--   begin;
--   drop function if exists public.ga_move_take(text);
--   drop function if exists public.ga_move_put(jsonb);
--   drop table if exists public.ga_moves;
--   commit;

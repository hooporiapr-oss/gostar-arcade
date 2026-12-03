-- ══════════════════════════════════════════════════════════════════
-- GOSTAR ARCADE — one-time move tokens (cognogym.com → gostararcade.com)
--
-- NOT APPLIED. Run in the Supabase SQL editor only with the owner's approval.
-- Additive only: one new table and two functions. Nothing existing is changed.
--
-- The old address stores the device's game data here and gets back a random
-- one-time token; only that token travels in the link. The new address trades
-- the token for the data once. Tokens:
--   • are 192-bit random values; only their SHA-256 hash is stored
--   • expire after 5 minutes and work once (replay returns nothing)
--   • have their data wiped the moment they are used
-- No sign-in session is ever stored: the player enters the access code once
-- on the new address and the same device id is recognised (no new slot).
-- ══════════════════════════════════════════════════════════════════

create table if not exists public.ga_moves (
  token_hash  text primary key,
  payload     jsonb,
  created_at  timestamptz not null default now(),
  used_at     timestamptz
);
-- No policies: the table cannot be read or written directly from the browser.
alter table public.ga_moves enable row level security;

create or replace function public.ga_move_put(p_payload jsonb)
returns text
language plpgsql security definer
set search_path = public, extensions
as $$
declare t text;
begin
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then raise exception 'bad payload'; end if;
  if pg_column_size(p_payload) > 32768 then raise exception 'payload too large'; end if;
  -- housekeeping: old rows never linger
  delete from public.ga_moves where created_at < now() - interval '1 day';
  t := encode(gen_random_bytes(24), 'hex');
  insert into public.ga_moves (token_hash, payload) values (encode(digest(t, 'sha256'), 'hex'), p_payload);
  return t;
end $$;

create or replace function public.ga_move_take(p_token text)
returns jsonb
language plpgsql security definer
set search_path = public, extensions
as $$
declare p jsonb;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{48}$' then return null; end if;
  update public.ga_moves m
     set used_at = now(), payload = null                  -- single use: data wiped as it is handed over
    from (select token_hash, payload as old_payload from public.ga_moves
           where token_hash = encode(digest(p_token, 'sha256'), 'hex')
             and used_at is null
             and created_at > now() - interval '5 minutes'
           for update) x
   where m.token_hash = x.token_hash
  returning x.old_payload into p;
  return p;                                                -- null for unknown, used or expired tokens
end $$;

revoke all on function public.ga_move_put(jsonb) from public;
revoke all on function public.ga_move_take(text) from public;
grant execute on function public.ga_move_put(jsonb) to anon;
grant execute on function public.ga_move_take(text) to anon;

-- Rollback (removes everything this file added):
--   drop function if exists public.ga_move_take(text);
--   drop function if exists public.ga_move_put(jsonb);
--   drop table if exists public.ga_moves;

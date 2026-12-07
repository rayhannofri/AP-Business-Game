create table if not exists public.puffer_rooms (
  code text primary key check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  version integer not null,
  is_public_lobby boolean not null default false,
  updated_at timestamptz not null default now(),
  state jsonb not null
);

alter table public.puffer_rooms enable row level security;
revoke all on public.puffer_rooms from anon, authenticated;
grant select, insert, update, delete on public.puffer_rooms to service_role;
create index if not exists puffer_public_lobbies on public.puffer_rooms (updated_at desc) where is_public_lobby;

-- Broadcast invalidations only, never seat credentials, questions, or answers.
create or replace function public.notify_puffer_room()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(jsonb_build_object('version',new.version), 'room', new.state->>'channel', false);
  return new;
end;
$$;

drop trigger if exists puffer_room_updates on public.puffer_rooms;
create trigger puffer_room_updates after update on public.puffer_rooms
for each row execute function public.notify_puffer_room();

-- Phrases and lip-point recordings. Each user can reach only their own rows.
create table public.phrases (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  text       text not null check (char_length(btrim(text)) between 1 and 120),
  created_at timestamptz not null default clock_timestamp(),
  unique (id, owner_id)
);

create table public.recordings (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  phrase_id  uuid not null,
  frames     jsonb not null check (jsonb_typeof(frames) = 'array' and pg_column_size(frames) < 2000000),
  created_at timestamptz not null default clock_timestamp(),
  -- The pair stops a recording being attached to someone else's phrase.
  foreign key (phrase_id, owner_id) references public.phrases (id, owner_id) on delete cascade
);

create index phrases_owner_idx on public.phrases (owner_id, created_at);
create index recordings_owner_idx on public.recordings (owner_id, created_at);
create index recordings_phrase_idx on public.recordings (phrase_id, owner_id);

alter table public.phrases enable row level security;
alter table public.recordings enable row level security;

create policy "phrases_select_own" on public.phrases for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "phrases_insert_own" on public.phrases for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "phrases_update_own" on public.phrases for update
  to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "phrases_delete_own" on public.phrases for delete
  to authenticated using ((select auth.uid()) = owner_id);

create policy "recordings_select_own" on public.recordings for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "recordings_insert_own" on public.recordings for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "recordings_delete_own" on public.recordings for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.phrases to authenticated;
grant select, insert, delete on public.recordings to authenticated;

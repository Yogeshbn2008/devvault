-- =========================================================
-- DevVault schema — v1: the entries table
-- Run this in Supabase → SQL Editor → New query → Run
-- =========================================================

-- 1. THE TABLE
-- One table for tickets, bugs and learnings (the "type" column says which).
create table public.entries (
  id            uuid primary key default gen_random_uuid(),

  -- Who owns this entry. Defaults to the logged-in user.
  -- "on delete cascade": if the user account is deleted, their entries go too.
  user_id       uuid not null default auth.uid()
                references auth.users (id) on delete cascade,

  type          text not null check (type in ('ticket', 'bug', 'learning')),
  title         text not null check (char_length(title) between 1 and 200),

  -- Quick capture: just "what happened". The rest can be filled in later.
  what_happened text,
  root_cause    text,
  solution      text,
  lesson        text,

  difficulty    smallint check (difficulty between 1 and 5),
  needs_details boolean not null default true,
  resume_worthy boolean not null default false,

  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 2. INDEX
-- The most common query: "my entries, newest first". This makes it fast.
create index entries_user_id_created_at_idx
  on public.entries (user_id, created_at desc);

-- 3. ACCESS: GRANT first, then ROW LEVEL SECURITY
-- GRANT = may logged-in users touch this table at all? (anon gets nothing)
grant select, insert, update, delete on table public.entries to authenticated;

-- RLS = which ROWS each user can see. Once enabled, nobody can read or
-- write rows until a policy allows it.
alter table public.entries enable row level security;

create policy "Users can view their own entries"
  on public.entries for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own entries"
  on public.entries for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own entries"
  on public.entries for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own entries"
  on public.entries for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. AUTO-UPDATE updated_at
-- A trigger: Postgres runs this function automatically before every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger entries_set_updated_at
  before update on public.entries
  for each row
  execute function public.set_updated_at();

  -- =========================================================
-- v2: TAGS (many-to-many)
--   entries ──< entry_tags >── tags
-- =========================================================

-- 1. TAGS: each user has their own list of tag names
create table public.tags (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  -- stored lowercase and trimmed, so "JWT" and " jwt " are the same tag
  name       text not null
             check (name = lower(trim(name)) and char_length(name) between 1 and 30),
  created_at timestamptz not null default now(),

  -- the same user can't have two tags with the same name
  -- (two DIFFERENT users can both have "jwt")
  unique (user_id, name)
);

grant select, insert, update, delete on table public.tags to authenticated;
alter table public.tags enable row level security;

create policy "Users can view their own tags"
  on public.tags for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own tags"
  on public.tags for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own tags"
  on public.tags for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own tags"
  on public.tags for delete to authenticated
  using ((select auth.uid()) = user_id);


-- 2. ENTRY_TAGS: the JOIN TABLE. One row = "this entry has this tag".
create table public.entry_tags (
  entry_id uuid not null references public.entries (id) on delete cascade,
  tag_id   uuid not null references public.tags (id) on delete cascade,

  -- COMPOSITE primary key: the same tag can't be linked to the same entry twice
  primary key (entry_id, tag_id)
);

-- The primary key already makes "tags of this entry" fast (entry_id comes first).
-- This index makes the reverse fast: "entries with this tag".
create index entry_tags_tag_id_idx on public.entry_tags (tag_id);

-- No UPDATE: a link is either there or not. To change tags, delete + insert.
grant select, insert, delete on table public.entry_tags to authenticated;
alter table public.entry_tags enable row level security;

-- entry_tags has no user_id, so the policies look it up with EXISTS:
-- "allow this row if the entry it points to is mine"
create policy "Users can view their own entry tags"
  on public.entry_tags for select to authenticated
  using (
    exists (
      select 1 from public.entries e
      where e.id = entry_id and e.user_id = (select auth.uid())
    )
  );

-- Linking needs BOTH the entry AND the tag to be mine
create policy "Users can tag their own entries with their own tags"
  on public.entry_tags for insert to authenticated
  with check (
    exists (
      select 1 from public.entries e
      where e.id = entry_id and e.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.tags t
      where t.id = tag_id and t.user_id = (select auth.uid())
    )
  );

create policy "Users can untag their own entries"
  on public.entry_tags for delete to authenticated
  using (
    exists (
      select 1 from public.entries e
      where e.id = entry_id and e.user_id = (select auth.uid())
    )
  );


-- =========================================================
-- v3: FULL-TEXT SEARCH on entries
-- =========================================================

-- A GENERATED column: Postgres computes it from the other columns
-- and recalculates it automatically on every insert/update.
-- Title words get weight 'A' (most important), notes get 'B'.
alter table public.entries
  add column search tsvector
  generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english',
      coalesce(what_happened, '') || ' ' ||
      coalesce(root_cause, '')    || ' ' ||
      coalesce(solution, '')      || ' ' ||
      coalesce(lesson, '')
    ), 'B')
  ) stored;

-- GIN index: like the index at the back of a book.
-- Each word stem points to the rows that contain it.
create index entries_search_idx on public.entries using gin (search);

-- =========================================================
-- v4: REVISION MODE (SM-2 spaced repetition)
-- =========================================================

-- 1. SM-2 STATE on each entry (one-to-one, so it lives on the row itself)
alter table public.entries
  add column interval_days    integer      not null default 1
             check (interval_days >= 1),
  add column ease_factor      numeric(3,2) not null default 2.50
             check (ease_factor between 1.30 and 3.50),
  add column review_count     integer      not null default 0,
  add column last_reviewed_at timestamptz,
  -- New entries become due one day after they are created
  add column next_review_at   timestamptz  not null default (now() + interval '1 day');

-- "What's due for me today?" → WHERE user_id = ... AND next_review_at <= now()
create index entries_user_id_next_review_idx
  on public.entries (user_id, next_review_at);


-- 2. REVIEWS: history of every review (one entry → many reviews)
create table public.reviews (
  -- identity = an auto-incrementing number (1, 2, 3 ...), Postgres's
  -- modern version of AUTO_INCREMENT. Fine here: review ids are never in URLs.
  id                bigint generated always as identity primary key,
  entry_id          uuid not null references public.entries (id) on delete cascade,
  user_id           uuid not null default auth.uid()
                    references auth.users (id) on delete cascade,
  grade             text not null check (grade in ('again', 'hard', 'good', 'easy')),
  new_interval_days integer not null check (new_interval_days >= 1),
  reviewed_at       timestamptz not null default now()
);

-- For streaks and "reviews per day": WHERE user_id = ... ORDER BY reviewed_at
create index reviews_user_id_reviewed_at_idx
  on public.reviews (user_id, reviewed_at desc);

-- APPEND-ONLY: users can read and add reviews, never edit or delete them.
-- (Deleting an entry still removes its reviews, through ON DELETE CASCADE.)
grant select, insert on table public.reviews to authenticated;
alter table public.reviews enable row level security;

create policy "Users can view their own reviews"
  on public.reviews for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can review their own entries"
  on public.reviews for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.entries e
      where e.id = entry_id and e.user_id = (select auth.uid())
    )
  );

-- =========================================================
-- v5: ENTRY LINKS (many-to-many from entries to entries)
-- =========================================================
create table public.entry_links (
  source_id  uuid not null references public.entries (id) on delete cascade,
  target_id  uuid not null references public.entries (id) on delete cascade,
  relation   text not null default 'related'
             check (relation in ('related', 'caused_by')),
  created_at timestamptz not null default now(),

  primary key (source_id, target_id),
  check (source_id <> target_id)
);

-- Only one link per pair: blocks B -> A when A -> B exists
create unique index entry_links_pair_idx
  on public.entry_links (least(source_id, target_id), greatest(source_id, target_id));

-- Fast lookup from the other side
create index entry_links_target_id_idx on public.entry_links (target_id);

grant select, insert, delete on table public.entry_links to authenticated;
alter table public.entry_links enable row level security;

create policy "Users can view their own entry links"
  on public.entry_links for select to authenticated
  using (
    exists (select 1 from public.entries e
            where e.id = source_id and e.user_id = (select auth.uid()))
  );

create policy "Users can link their own entries"
  on public.entry_links for insert to authenticated
  with check (
    exists (select 1 from public.entries e
            where e.id = source_id and e.user_id = (select auth.uid()))
    and exists (select 1 from public.entries e
            where e.id = target_id and e.user_id = (select auth.uid()))
  );

create policy "Users can remove their own entry links"
  on public.entry_links for delete to authenticated
  using (
    exists (select 1 from public.entries e
            where e.id = source_id and e.user_id = (select auth.uid()))
  );


-- =========================================================
-- v6: SAVE A REVIEW IN ONE TRANSACTION
-- =========================================================
create or replace function public.save_review(
  p_entry_id       uuid,
  p_grade          text,
  p_interval_days  integer,
  p_ease_factor    numeric,
  p_review_count   integer,
  p_next_review_at timestamptz
)
returns void
language plpgsql
security invoker          -- runs as the caller, so RLS still applies
set search_path = ''      -- forces full names like public.entries
as $$
begin
  update public.entries
  set interval_days    = p_interval_days,
      ease_factor      = p_ease_factor,
      review_count     = p_review_count,
      last_reviewed_at = now(),
      next_review_at   = p_next_review_at
  where id = p_entry_id;

  -- RLS hides other users' rows, so nothing gets updated
  if not found then
    raise exception 'Entry not found';
  end if;

  insert into public.reviews (entry_id, grade, new_interval_days)
  values (p_entry_id, p_grade, p_interval_days);
end;
$$;

revoke execute on function public.save_review(uuid, text, integer, numeric, integer, timestamptz)
  from public, anon;
grant execute on function public.save_review(uuid, text, integer, numeric, integer, timestamptz)
  to authenticated;


-- =========================================================
-- v7: REPLACE AN ENTRY'S TAGS IN ONE TRANSACTION
-- =========================================================
create or replace function public.set_entry_tags(p_entry_id uuid, p_names text[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- RLS means this only finds your own entry
  if not exists (select 1 from public.entries where id = p_entry_id) then
    raise exception 'Entry not found';
  end if;

  delete from public.entry_tags where entry_id = p_entry_id;

  insert into public.tags (name)
  select unnest(p_names)
  on conflict (user_id, name) do nothing;

  insert into public.entry_tags (entry_id, tag_id)
  select p_entry_id, id from public.tags where name = any (p_names);
end;
$$;

revoke execute on function public.set_entry_tags(uuid, text[]) from public, anon;
grant execute on function public.set_entry_tags(uuid, text[]) to authenticated;


-- =========================================================
-- v8: READ-ONLY DEMO ACCOUNT
-- =========================================================
do $$
declare
  demo_id uuid;
  t text;
begin
  -- Use the ID, which stays the same even if the email is changed
  select id into demo_id from auth.users where email = 'demo@devvault.app';
  if demo_id is null then
    raise exception 'Demo user not found';
  end if;

  foreach t in array array['entries', 'tags', 'entry_tags', 'reviews', 'entry_links']
  loop
    execute format('create policy "Demo cannot insert" on public.%I
      as restrictive for insert to authenticated
      with check ((select auth.uid()) <> %L)', t, demo_id);
    execute format('create policy "Demo cannot update" on public.%I
      as restrictive for update to authenticated
      using ((select auth.uid()) <> %L)', t, demo_id);
    execute format('create policy "Demo cannot delete" on public.%I
      as restrictive for delete to authenticated
      using ((select auth.uid()) <> %L)', t, demo_id);
  end loop;
end $$;


-- =========================================================
-- v9: SIMILAR PAST ENTRIES
-- =========================================================
create or replace function public.similar_entries(p_entry_id uuid)
returns table (id uuid, type text, title text)
language sql
stable
security invoker          -- RLS limits results to your own entries
set search_path = ''
as $$
  with source as (
    select e.id,
      -- title words joined with OR, so any shared word can match
      (select string_agg('''' || replace(w, '''', '''''') || '''', ' | ')
       from unnest(tsvector_to_array(to_tsvector('english', e.title))) as w
      )::tsquery as words
    from public.entries e
    where e.id = p_entry_id
  ),
  scored as (
    select e.id, e.type::text as type, e.title::text as title, e.created_at,
      coalesce(ts_rank(e.search, s.words), 0) as text_score,
      (select count(*)
       from public.entry_tags a
       join public.entry_tags b on b.tag_id = a.tag_id
       where a.entry_id = s.id and b.entry_id = e.id) as shared_tags
    from public.entries e
    cross join source s
    where e.id <> s.id
  )
  select id, type, title
  from scored
  where shared_tags > 0 or text_score > 0
  order by shared_tags + text_score desc, created_at desc
  limit 3;
$$;

revoke execute on function public.similar_entries(uuid) from public, anon;
grant execute on function public.similar_entries(uuid) to authenticated;


-- =========================================================
-- v10: SEARCH ENTRY TEXT AND TAG NAMES
-- =========================================================
create or replace function public.search_entries(p_query text)
returns setof public.entries   -- real entry rows, so the app can filter further
language sql
stable
security invoker               -- RLS still applies
set search_path = ''
as $$
  select e.*
  from public.entries e
  where e.search @@ websearch_to_tsquery('english', p_query)
     or exists (
       select 1
       from public.entry_tags et
       join public.tags t on t.id = et.tag_id
       where et.entry_id = e.id
         and t.name = lower(trim(p_query))
     );
$$;

revoke execute on function public.search_entries(text) from public, anon;
grant execute on function public.search_entries(text) to authenticated;


-- =========================================================
-- v11: PING (used by the keep-awake job, returns no data)
-- =========================================================
create or replace function public.ping()
returns integer
language sql
set search_path = ''
as $$ select 1 $$;

grant execute on function public.ping() to anon;


-- =========================================================
-- v12: AI RATE LIMIT
-- =========================================================
create table public.ai_usage (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  used_at timestamptz not null default now()
);
create index ai_usage_used_at_idx on public.ai_usage (used_at);

-- No grants and no policies: users cannot read or erase their usage
alter table public.ai_usage enable row level security;
revoke all on table public.ai_usage from anon, authenticated;

create or replace function public.claim_ai_request()
returns text
language plpgsql
security definer          -- runs as the owner, so it can use the locked table
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null or (select auth.jwt() ->> 'email') = 'demo@devvault.app' then
    return 'not_allowed';
  end if;

  -- One claim at a time, so two clicks cannot both take the last slot
  perform pg_advisory_xact_lock(hashtext('ai_usage'));

  if (select count(*) from public.ai_usage
      where user_id = uid and used_at > now() - interval '24 hours') >= 5 then
    return 'user_limit';
  end if;
  if (select count(*) from public.ai_usage
      where used_at > now() - interval '24 hours') >= 50 then
    return 'app_limit';
  end if;

  insert into public.ai_usage (user_id) values (uid);
  return 'ok';
end;
$$;

revoke execute on function public.claim_ai_request() from public, anon;
grant execute on function public.claim_ai_request() to authenticated;

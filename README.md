# DevVault

**An engineering log for software interns.** Record the tickets you work on, the bugs you debug and the concepts you learn, find them again with full-text search, revise them with spaced repetition, and turn them into resume material.

**Live:** https://devvault-drab.vercel.app/ (login required)

[![CI](https://github.com/Yogeshbn2008/devvault/actions/workflows/ci.yml/badge.svg)](https://github.com/Yogeshbn2008/devvault/actions/workflows/ci.yml)

> 🚧 In active development. The first real user is a senior starting a 6-month internship in February 2027.

## Why

During an internship you work on dozens of tickets and debug problems in unfamiliar code, but six months later most of the specifics are gone: the root causes, the fixes, the lessons. That's exactly what interviews ask about. DevVault makes capturing them take seconds, and brings them back before they're forgotten.

## Features

- **Quick capture:** save a ticket, bug or learning with just a title, a short note and tags. Root cause, fix and lesson can be filled in later; incomplete entries are flagged "needs details".
- **Full-text search:** Postgres full-text search with stemming ("timeout" also finds "timed out"), title matches weighted above notes, and web-style syntax (`"exact phrase"`, `-exclude`).
- **Filters in the URL:** filter by type, tag and search text together (`?type=bug&tag=supabase&q=timeout`). Filtered views survive a refresh and can be bookmarked.
- **Tags:** many-to-many tagging, click any tag chip to filter.
- **Entry links:** connect entries as "related to" or "caused by"; each link shows on both entries.
- **Data export:** download your entries, tags, links and review history as JSON.
- **Similar entries:** each entry suggests related past ones by shared tags and title words.
- **Timeline:** entries grouped by month (IST) with counts.
- **Revision mode:** spaced repetition with the SM-2 algorithm (Again / Hard / Good / Easy). Explain the entry out loud first, then reveal your notes and grade yourself. Each button previews its next interval.
- **Resume page:** entries marked ⭐ resume-worthy, grouped by type, with one-click Markdown export.
- **Dashboard:** entry counts, entries due for revision, entries needing details, and a daily review streak.
- **Auth and privacy:** email/password accounts; every user sees only their own data, enforced by the database itself.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions) |
| Language | TypeScript |
| Database | PostgreSQL on Supabase (no ORM: SQL schema, Supabase client) |
| Auth | Supabase Auth with cookie-based sessions (`@supabase/ssr`) |
| Security | Row Level Security on every table |
| Styling | Tailwind CSS |
| Tests | Node's built-in test runner |
| Hosting | Vercel |

## Architecture

```
Browser ──► Next.js on Vercel ──────────────► Supabase
            • Server Components (read data)     • Auth
            • Server Actions (write data)       • Postgres + Row Level Security
            • proxy.ts (session refresh,
              protects /dashboard)
```

There is no separate backend server. Server Actions replace API routes, and Row Level Security replaces hand-written authorization middleware: even a query with no `WHERE user_id = ...` only returns the logged-in user's rows.

## Data model

```
entries ──< entry_tags >── tags        (many-to-many)
entries ──< reviews                    (one-to-many, append-only history)
```

- **`entries`**: one table for tickets, bugs and learnings (a `type` column), plus SM-2 state and a generated full-text `search` column with a GIN index
- **`tags`** / **`entry_tags`**: per-user tags and a join table with a composite primary key
- **`reviews`**: one row per revision, used for the streak
- **`entry_links`**: a many-to-many join table from entries to entries, with one link per pair and no self-links

The full schema, including all RLS policies, is in [`supabase/schema.sql`](supabase/schema.sql).

## Security

- **Row Level Security on every table.** The `entry_tags` policies use `EXISTS` to check that both the entry and the tag belong to the user.
- **Least-privilege grants:** `entry_tags` can't be updated (only added or removed), and `reviews` is append-only (no update or delete). `entry_links` cannot be updated, and creating a link requires owning both entries.
- **Validation in layers:** HTML attributes for quick feedback, server-side checks in every Server Action, and `CHECK` constraints in Postgres as the final guard.
- **The browser is not trusted for ownership.** IDs it sends, such as a link target, are checked by Row Level Security.
- Sessions are verified with `getClaims()`. Only the publishable key is used; the secret key never leaves the developer's machine.

## Design decisions

- **One `entries` table instead of separate tables per type:** search, tagging, revision and the resume page all work across every entry type with a single query.
- **Pure functions for the logic:** the SM-2 scheduler (`src/lib/sm2.ts`) and the streak (`src/lib/streak.ts`) have no database access, so they're unit tested and the same SM-2 code previews intervals in the browser and saves them on the server.
- **Two joins for the tag filter:** an inner join filters the entries while a left join still returns *all* tags of each match.

### Known limitations

- Reviews and tag replacement are each atomic, but saving an entry and then its tags is still two requests, so tags can fail after the entry is saved.
- The streak uses Indian Standard Time for all users.
- Tags aren't included in full-text search (tag chips cover that for now).
- Email confirmation is off until a custom email provider is set up.

## Running locally

**Requirements:** Node.js 22.18 or newer, and a free Supabase project.

1. Clone and install:
   ```bash
   git clone https://github.com/Yogeshbn2008/devvault.git
   cd devvault
   npm install
   ```
2. In your Supabase project, open **SQL Editor** and run the whole of `supabase/schema.sql`.
3. Create `.env.local` in the project root:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```
4. Start the app:
   ```bash
   npm run dev
   ```
5. Run the tests:
   ```bash
   npm test
   ```

## Project structure

```
src/
├── app/
│   ├── (auth pages)   login/, signup/
│   └── dashboard/     overview, entries/ (list, [id] detail), revision/, resume/
├── components/        shared UI (user info, logout)
├── lib/
│   ├── supabase/      browser client, server client, session refresh
│   ├── sm2.ts         spaced-repetition scheduler (+ tests)
│   ├── streak.ts      review streak (+ tests)
│   └── tags.ts        tag parsing and saving
└── proxy.ts           runs before every request
supabase/
└── schema.sql         tables, indexes, grants and RLS policies
```

## Roadmap

- [x] Links between entries ("this bug came from that ticket")
- [x] Full data export
- [ ] Demo account and screenshots
- [ ] Hybrid search (full-text plus semantic search with pgvector), once there's enough real data to justify it
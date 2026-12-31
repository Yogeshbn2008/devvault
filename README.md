# DevVault

**An engineering log for software interns.** Record the tickets you work on, the bugs you debug and the concepts you learn, find them again with full-text search, revise them with spaced repetition, and turn them into resume material.

**Live:** https://devvault-drab.vercel.app/

**Try it without signing up:** click **Try the demo** on the home page. It opens a read-only account with sample entries.

[![CI](https://github.com/Yogeshbn2008/devvault/actions/workflows/ci.yml/badge.svg)](https://github.com/Yogeshbn2008/devvault/actions/workflows/ci.yml)

> 🚧 In active development. Its first real users are seniors starting internships in early 2027.

## Why

During an internship you work on dozens of tickets and debug problems in unfamiliar code, but six months later most of the specifics are gone: the root causes, the fixes, the lessons. That's exactly what interviews ask about. DevVault makes capturing them take seconds, and brings them back before they're forgotten.

## Features

- **Quick capture:** save a ticket, bug or learning with just a title, a short note and tags. Root cause, fix and lesson can be filled in later; incomplete entries are flagged "needs details".
- **Search:** Postgres full-text search with stemming, title matches weighted above notes, and web-style syntax (`"exact phrase"`, `-exclude`). A search that is exactly a tag name also finds entries with that tag.
- **Filters in the URL:** filter by type, tag and search text together (`?type=bug&tag=supabase&q=timeout`). Filtered views survive a refresh and can be bookmarked.
- **Tags:** many-to-many tagging, click any tag chip to filter.
- **Entry links:** connect entries as "related to" or "caused by"; each link shows on both entries.
- **Data export:** download your entries, tags, links and review history as JSON.
- **Similar entries:** each entry suggests related past ones by shared tags and title words.
- **Timeline:** entries grouped by month (IST) with counts.
- **AI resume suggestions:** Gemini drafts bullets from the entries you tick (their text is sent to Google's free tier). Limited to 5 requests per user and 50 overall per day.
- **Revision mode:** spaced repetition with the SM-2 algorithm (Again / Hard / Good / Easy). Explain the entry out loud first, then reveal your notes and grade yourself. Each button previews its next interval.
- **Resume page:** entries marked ⭐ resume-worthy, grouped by type, with one-click Markdown export.
- **Dashboard:** entry counts, entries due for revision, entries needing details, and a daily review streak.
- **Auth and privacy:** email/password accounts with password reset by email; every user sees only their own data, enforced by the database itself.
- **Read-only demo:** visitors can explore a sample account without being able to change its data.
- **Mobile navigation:** a menu for narrow screens.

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
| CI | GitHub Actions (lint, tests, build, and a twice-weekly database ping) |
| Email | Gmail SMTP through Supabase Auth |
| Hosting | Vercel |

## Architecture

```
Browser ──► Next.js on Vercel ──────────────► Supabase
            • Server Components (read data)     • Auth
            • Server Actions (write data)       • Postgres + Row Level Security
            • Route Handlers (export, email)    • SQL functions (RPC)
            • proxy.ts (session refresh,
              protects /dashboard)
```

There is no separate backend server. Server Actions and a few Route Handlers do that job, and Row Level Security replaces hand-written authorization middleware: even a query with no `WHERE user_id = ...` only returns the logged-in user's rows.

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
- **Read-only demo:** restrictive RLS policies block inserts, updates and deletes for the demo user.
- **Database functions run as the caller** (`security invoker`), so RLS still applies inside them.
- **Validation in layers:** HTML attributes for quick feedback, server-side checks in every Server Action, and `CHECK` constraints in Postgres as the final guard.
- **The browser is not trusted for ownership.** IDs it sends, such as a link target, are checked by Row Level Security.
- Sessions are verified with `getClaims()`. Only the publishable key is used; the secret key never leaves the developer's machine.

## Design decisions

- **One `entries` table instead of separate tables per type:** search, tagging, revision and the resume page all work across every entry type with a single query.
- **Pure functions for the logic:** the SM-2 scheduler, the streak and the timeline grouping (`src/lib/`) have no database access, so they're unit tested and the same SM-2 code previews intervals in the browser and saves them on the server.
- **Transactions for multi-step writes:** saving a review and replacing tags each run inside one Postgres function, so they fully succeed or fully fail.
- **Two joins for the tag filter:** an inner join filters the entries while a left join still returns *all* tags of each match.

### Known limitations

- Reviews and tag replacement are each atomic, but saving an entry and then its tags is still two requests, so tags can fail after the entry is saved.
- The streak uses Indian Standard Time for all users.
- Email confirmation is off; the confirmation page is not built yet.
- "Similar entries" and search match words, not meaning.
- No end-to-end tests or automated database security tests.

## Running locally

**Requirements:** Node.js 22.18 or newer, and a free Supabase project.

1. Clone and install:
   ```bash
   git clone https://github.com/Yogeshbn2008/devvault.git
   cd devvault
   npm install
   ```
2. In your Supabase project, create the demo user under **Authentication → Users** with the email `demo@devvault.app`. Then open **SQL Editor** and run the whole of `supabase/schema.sql`. The demo section stops with an error if that user does not exist.
3. Create `.env.local` in the project root:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   DEMO_EMAIL=demo@devvault.app
   DEMO_PASSWORD=the-demo-user-password
   ```
4. Start the app:
   ```bash
   npm run dev
   ```
Password reset also needs custom SMTP, the reset email template pointing to `/auth/confirm` with `token_hash` and `type=recovery`, and your app URL in the allowed redirect URLs.

5. Run the tests:
   ```bash
   npm test
   ```

## Project structure

```
src/
├── app/
│   ├── (auth pages)   login/, signup/, forgot-password/, update-password/, auth/confirm/
│   └── dashboard/     overview, entries/, revision/, resume/, timeline/, export/
├── components/        shared UI (user info, logout)
├── lib/
│   ├── supabase/      browser client, server client, session refresh
│   ├── sm2.ts         spaced-repetition scheduler (+ tests)
│   ├── streak.ts      review streak (+ tests)
│   ├── timeline.ts    monthly grouping (+ tests)
│   └── tags.ts        tag parsing and saving
└── proxy.ts           runs before every request
supabase/
└── schema.sql         tables, indexes, functions, grants and RLS policies
.github/workflows/     ci.yml, keep-awake.yml
```

AI suggestions also need `GEMINI_API_KEY` and `GEMINI_MODEL` in `.env.local`.

## Roadmap

- [x] Links between entries ("this bug came from that ticket")
- [x] Full data export
- [x] Demo account
- [ ] UI polish
- [ ] End-to-end tests
- [ ] Hybrid search (full-text plus semantic search with pgvector), once there's enough real data to justify it
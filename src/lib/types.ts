// TypeScript types that match our database tables.
// If you change a column in supabase/schema.sql, update it here too.

export type EntryType = "ticket" | "bug" | "learning";

export type Entry = {
  id: string;
  type: EntryType;
  title: string;
  what_happened: string | null;
  needs_details: boolean;
  resume_worthy: boolean;
  created_at: string; // Postgres timestamptz arrives as an ISO string
};
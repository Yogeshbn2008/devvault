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

// Entry plus its tags, as returned by .select("..., tags(name)")
export type EntryWithTags = Entry & {
  tags: { name: string }[];
};

// Full entry, used on the detail page
export type EntryDetail = Entry & {
  root_cause: string | null;
  solution: string | null;
  lesson: string | null;
  difficulty: number | null;
};

// TYPE GUARD: checks a plain string at runtime, and tells TypeScript
// "if this returns true, value is an EntryType".
export function isEntryType(value: unknown): value is EntryType {
  return value === "ticket" || value === "bug" || value === "learning";
}

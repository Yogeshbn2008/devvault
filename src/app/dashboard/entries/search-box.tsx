// SEARCH BOX: a GET form. Submitting it just changes the URL to
// /dashboard/entries?q=timeout — the page re-renders on the server.
// <Form> from next/form = a normal <form>, but it navigates without a
// full page reload. No useState, no onSubmit, no "use client" needed.

import Form from "next/form";
import Link from "next/link";

type SearchBoxProps = {
  searchParams: Promise<{ type?: string; tag?: string; q?: string }>;
};

export default async function SearchBox({ searchParams }: SearchBoxProps) {
  const { type, tag, q } = await searchParams;

  return (
    <Form action="/dashboard/entries" className="flex gap-2 mb-4">
      <input
        name="q"
        defaultValue={q ?? ""}
        placeholder='Search everything… e.g. timeout, "env vars", render -atlas'
        className="flex-1 px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
      />
      {/* Hidden inputs keep the current type/tag filter when you search */}
      {type && <input type="hidden" name="type" value={type} />}
      {tag && <input type="hidden" name="tag" value={tag} />}
      <button
        type="submit"
        className="px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors"
      >
        Search
      </button>
      {q && (
        <Link
          href="/dashboard/entries"
          className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
        >
          Clear
        </Link>
      )}
    </Form>
  );
}
// RESUME PAGE — URL: /dashboard/resume
// Shows every entry marked ⭐ resume-worthy, grouped by type,
// with a button to copy them all as Markdown.

import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { EntryDetail, EntryType } from "@/lib/types";
import CopyButton from "./copy-button";
import AiSection from "./ai-section";

const GROUPS: { type: EntryType; heading: string }[] = [
  { type: "ticket", heading: "🎫 Tickets & features" },
  { type: "bug", heading: "🐛 Bugs debugged" },
  { type: "learning", heading: "💡 Things learned" },
];

export default function ResumePage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">Resume</h1>
      <p className="text-muted-foreground mt-1">
        Entries you marked ⭐ resume-worthy. Use them as raw material for resume bullets.
      </p>

      <Suspense fallback={null}>
        <AiSection />
      </Suspense>

      <Suspense fallback={<p className="mt-8 text-sm text-muted-foreground">Loading...</p>}>
        <ResumeList />
      </Suspense>
    </div>
  );
}

async function ResumeList() {
  const supabase = await createClient();

  // SQL: SELECT ... FROM entries WHERE resume_worthy = true ORDER BY created_at
  const { data, error } = await supabase
    .from("entries")
    .select("id, type, title, what_happened, root_cause, solution, lesson, difficulty, needs_details, resume_worthy, created_at")
    .eq("resume_worthy", true)
    .order("created_at", { ascending: true });

  if (error) {
    return <p className="mt-8 text-sm text-red-500">Could not load: {error.message}</p>;
  }

  const entries = (data ?? []) as EntryDetail[];

  if (entries.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-dashed border-border p-12 text-center">
        <p className="font-medium">Nothing starred yet</p>
        <p className="text-sm text-muted-foreground mt-2">
          Open an entry and tick ⭐ Resume-worthy to see it here.
        </p>
      </div>
    );
  }

  // Build the Markdown text on the server; the button only copies it.
  const markdown = GROUPS.map(({ type, heading }) => {
    const items = entries.filter((e) => e.type === type);
    if (items.length === 0) return "";
    const lines = items.map((e) => {
      const detail = [e.solution, e.lesson].filter(Boolean).join(" Learned: ");
      return `- **${e.title}**${detail ? ` — ${detail}` : ""}`;
    });
    return `## ${heading}\n${lines.join("\n")}`;
  })
    .filter(Boolean)
    .join("\n\n");

  return (
    <div className="mt-8">
      <CopyButton text={markdown} />

      {GROUPS.map(({ type, heading }) => {
        const items = entries.filter((e) => e.type === type);
        if (items.length === 0) return null;
        return (
          <section key={type} className="mt-8">
            <h2 className="text-lg font-semibold">{heading}</h2>
            <ul className="mt-3 space-y-3">
              {items.map((e) => (
                <li key={e.id} className="rounded-xl border border-border bg-card p-4">
                  <Link href={`/dashboard/entries/${e.id}`} className="font-medium hover:underline">
                    {e.title}
                  </Link>
                  {e.solution && (
                    <p className="mt-1 text-sm">
                      <span className="text-muted-foreground">Fix:</span> {e.solution}
                    </p>
                  )}
                  {e.lesson && (
                    <p className="mt-1 text-sm">
                      <span className="text-muted-foreground">Learned:</span> {e.lesson}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
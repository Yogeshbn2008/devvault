// ENTRIES PAGE — src/app/dashboard/entries/page.tsx
// URL: yoursite.com/dashboard/entries
//
// This page will list all entries (tickets, bugs, learnings).
// For now, it's a placeholder that shows the empty state.
// We'll build the entry creation form in our next session.

import { Suspense } from "react";
import EntriesList from "./entries-list";
import QuickCapture from "./quick-capture";
export default function EntriesPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Entries</h1>
          <p className="text-muted-foreground mt-1">
            Your tickets, bugs, and learnings in one place.
          </p>
        </div>
        
      </div>

            <QuickCapture />

      {/* Filter tabs — shows the entry type concept */}
      <div className="flex gap-2 mb-6">
        {["All", "Ticket", "Bug", "Learning"].map((tab) => (
          <button
            key={tab}
            className="px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-muted transition-colors"
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Empty state */}
            <Suspense
        fallback={<p className="text-sm text-muted-foreground">Loading entries...</p>}
      >
        <EntriesList />
      </Suspense>
    </div>
  );
}

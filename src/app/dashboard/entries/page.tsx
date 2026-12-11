// ENTRIES PAGE — src/app/dashboard/entries/page.tsx
// URL: yoursite.com/dashboard/entries
//
// This page will list all entries (tickets, bugs, learnings).
// For now, it's a placeholder that shows the empty state.
// We'll build the entry creation form in our next session.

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
        {/* This button does nothing yet — we'll wire it up next */}
        <button className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity">
          + New Entry
        </button>
      </div>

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
      <div className="rounded-xl border border-border border-dashed p-16 text-center">
        <div className="text-4xl mb-4">📝</div>
        <h3 className="text-lg font-semibold">No entries yet</h3>
        <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
          When you work on a ticket, debug a bug, or learn something new,
          record it here. You&apos;ll thank yourself later.
        </p>
      </div>
    </div>
  );
}

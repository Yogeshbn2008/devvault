// ENTRIES PAGE — src/app/dashboard/entries/page.tsx
// URL: yoursite.com/dashboard/entries
//
// This page will list all entries (tickets, bugs, learnings).
// For now, it's a placeholder that shows the empty state.
// We'll build the entry creation form in our next session.

import { Suspense } from "react";
import EntriesList from "./entries-list";
import QuickCapture from "./quick-capture";
import FilterTabs from "./filter-tabs";
import SearchBox from "./search-box";

// searchParams = the ?type=bug part of the URL.
// In Next.js 15+ it's a Promise: it only exists when a real request arrives.
type EntriesPageProps = {
   searchParams: Promise<{ type?: string; tag?: string; q?: string }>;
};

export default function EntriesPage({ searchParams }: EntriesPageProps) {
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

            <Suspense fallback={<div className="h-10 mb-4" />}>
        <SearchBox searchParams={searchParams} />
      </Suspense>

      <Suspense fallback={<div className="h-9 mb-6" />}>
        <FilterTabs searchParams={searchParams} />
      </Suspense>

      {/* Empty state */}
            <Suspense
        fallback={<p className="text-sm text-muted-foreground">Loading entries...</p>}
      >
        <EntriesList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

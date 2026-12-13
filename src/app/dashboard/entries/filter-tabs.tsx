// FILTER TABS: plain links that change the URL (?type=bug).
// The page re-renders on the server with the new searchParams,
// so the filter state lives in the URL — shareable and survives refresh.

import Link from "next/link";
import { isEntryType } from "@/lib/types";

const TABS = [
  { label: "All", value: null },
  { label: "🎫 Tickets", value: "ticket" },
  { label: "🐛 Bugs", value: "bug" },
  { label: "💡 Learnings", value: "learning" },
];

type FilterTabsProps = {
    searchParams: Promise<{ type?: string; tag?: string }>;
};

export default async function FilterTabs({ searchParams }: FilterTabsProps) {
   const { type, tag } = await searchParams;
  const active = isEntryType(type) ? type : null;
  const activeTag = tag?.trim().toLowerCase();

  return (
    <nav className="flex gap-2 mb-6">
      {TABS.map((tab) => {
        const isActive = tab.value === active;
        return (
          <Link
            key={tab.label}
            href={tab.value ? `/dashboard/entries?type=${tab.value}` : "/dashboard/entries"}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
              isActive
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:bg-muted"
            }`}
          >
            {tab.label}
          </Link>
                );
      })}

      {/* When filtering by a tag, show it with an ✕ to clear it */}
      {activeTag && (
        <Link
          href="/dashboard/entries"
          className="px-3 py-1.5 text-sm rounded-lg bg-primary text-primary-foreground"
        >
          #{activeTag} ✕
        </Link>
      )}
    </nav>
  );
}
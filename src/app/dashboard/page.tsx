// DASHBOARD OVERVIEW PAGE — src/app/dashboard/page.tsx
// URL: yoursite.com/dashboard
//
// This is a SERVER COMPONENT (no "use client").
// It just displays static content — no interactivity needed yet.
// Later, this will fetch the user's stats from Supabase.

import Link from "next/link";

export default function DashboardPage() {
  return (
    <div>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Your engineering experience at a glance.
        </p>
      </div>

      {/* Stats cards — hardcoded for now, will be dynamic later */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total Entries" value="0" icon="📋" />
        <StatCard label="Tickets" value="0" icon="🎫" />
        <StatCard label="Bugs Debugged" value="0" icon="🐛" />
        <StatCard label="Concepts Learned" value="0" icon="💡" />
      </div>

      {/* Recent entries — empty state */}
      <div className="mt-12">
        <h2 className="text-lg font-semibold mb-4">Recent Entries</h2>
        <div className="rounded-xl border border-border p-12 text-center">
          <p className="text-muted-foreground">
            No entries yet. Start by recording your first ticket or learning.
          </p>
          <Link
            href="/dashboard/entries"
            className="inline-block mt-4 text-sm font-medium text-primary hover:underline"
          >
            Create your first entry →
          </Link>
        </div>
      </div>
    </div>
  );
}

// A simple reusable component — defined in the same file for now
// We'll extract it to src/components/ when we have more components
function StatCard({
  label,
  value,
  icon,
}: {
  label: string;    // TypeScript: label must be a string
  value: string;    // TypeScript: value must be a string
  icon: string;     // TypeScript: icon must be a string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="mt-3 text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

// DASHBOARD OVERVIEW PAGE — src/app/dashboard/page.tsx
// URL: yoursite.com/dashboard
//
// This is a SERVER COMPONENT (no "use client").
// It just displays static content — no interactivity needed yet.
// Later, this will fetch the user's stats from Supabase.

import { Suspense } from "react";
import DashboardStats from "./stats";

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

      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading your stats...</p>}>
        <DashboardStats />
      </Suspense>
    </div>
  );
}



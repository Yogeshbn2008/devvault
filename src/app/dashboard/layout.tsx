// DASHBOARD LAYOUT — src/app/dashboard/layout.tsx
//
// THIS IS THE MOST IMPORTANT NEXT.JS CONCEPT TO UNDERSTAND.
//
// In CodeTrack, you probably had one big App.jsx with a sidebar/navbar,
// and conditionally rendered different content based on the route.
//
// In Next.js, LAYOUTS do this automatically:
//   - layout.tsx wraps all pages inside its folder
//   - It persists across navigations (doesn't re-render when you switch pages)
//   - The sidebar stays mounted, only the main content changes
//
// Folder structure:
//   dashboard/
//     layout.tsx      ← THIS FILE (sidebar + header, wraps everything below)
//     page.tsx        ← /dashboard (overview)
//     entries/
//       page.tsx      ← /dashboard/entries
//     settings/
//       page.tsx      ← /dashboard/settings
//
// All three pages share this layout's sidebar. Zero extra code needed.

import Link from "next/link";
import { Suspense } from "react";
import UserInfo from "@/components/user-info";
import LogoutButton from "@/components/logout-button";
import MobileNav from "./mobile-nav";
import NavLinks from "./nav-links";
import DemoBanner from "./demo-banner";

// Navigation items — we'll expand this as we build features
const navItems = [
  { href: "/dashboard", label: "Overview", icon: "📊" },
  { href: "/dashboard/entries", label: "Entries", icon: "📋" },
  { href: "/dashboard/revision", label: "Revision", icon: "🔄" },
  { href: "/dashboard/timeline", label: "Timeline", icon: "" },
  { href: "/dashboard/resume", label: "Resume", icon: "📄" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      {/* ===== MOBILE NAV ===== */}
      <MobileNav items={navItems}>
        <Suspense fallback={<p className="text-xs text-muted-foreground">Loading...</p>}>
          <UserInfo />
        </Suspense>
        <LogoutButton />
      </MobileNav>

      {/* ===== SIDEBAR ===== */}
      <aside className="on-navy hidden w-60 flex-col bg-sidebar p-5 text-white md:flex">
        <Link href="/dashboard" className="mb-8 px-3.5 text-xl font-bold">DevVault</Link>
        <div className="flex-1">
          <NavLinks items={navItems} />
        </div>
        <div className="border-t border-border pt-4">
          <Suspense fallback={<p className="text-xs text-muted-foreground">Loading...</p>}>
            <UserInfo />
          </Suspense>
          <LogoutButton />
        </div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className="flex-1 min-w-0 p-4 md:p-10">
        {/* {children} is whatever page matches the current URL */}
        {/* /dashboard → dashboard/page.tsx */}
        {/* /dashboard/entries → dashboard/entries/page.tsx */}
        <Suspense fallback={null}>
          <DemoBanner />
        </Suspense>
        {children}
      </main>
    </div>
  );
}

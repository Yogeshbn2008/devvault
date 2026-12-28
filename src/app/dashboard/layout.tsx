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
import DemoBanner from "./demo-banner";

// Navigation items — we'll expand this as we build features
const navItems = [
  { href: "/dashboard", label: "Overview", icon: "📊" },
  { href: "/dashboard/entries", label: "Entries", icon: "📋" },
  { href: "/dashboard/revision", label: "Revision", icon: "🔄" },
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
      <aside className="w-64 border-r border-border bg-card p-6 hidden md:flex flex-col">
        {/* Logo */}
        <Link href="/dashboard" className="text-xl font-bold mb-8">
          ⚡ DevVault
        </Link>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* User section at bottom */}
        <div className="pt-4 border-t border-border">
                   <Suspense
            fallback={<p className="text-xs text-muted-foreground">Loading...</p>}
          >
            <UserInfo />
          </Suspense>
          <LogoutButton />
        </div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className="flex-1 min-w-0 p-4 md:p-8">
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

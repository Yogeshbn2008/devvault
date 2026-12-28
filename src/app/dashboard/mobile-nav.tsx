"use client";

import Link from "next/link";
import { useState } from "react";
import NavLinks from "./nav-links";

type NavItem = { href: string; label: string; icon: string };

export default function MobileNav({
  items,
  children,
}: {
  items: NavItem[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="on-navy md:hidden bg-sidebar text-white">
      <div className="flex items-center justify-between p-4">
        <Link href="/dashboard" onClick={() => setOpen(false)} className="text-lg font-bold">
          DevVault
        </Link>
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="px-3 py-1.5 text-sm border border-border rounded-lg"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <div className="px-4 pb-4">
          <NavLinks items={items} onNavigate={() => setOpen(false)} />
          <div className="mt-3 pt-3 border-t border-border">{children}</div>
        </div>
      )}
    </header>
  );
}
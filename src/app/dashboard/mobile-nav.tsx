"use client";

import Link from "next/link";
import { useState } from "react";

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
    <header className="md:hidden border-b border-border bg-card">
      <div className="flex items-center justify-between p-4">
        <Link href="/dashboard" onClick={() => setOpen(false)} className="text-lg font-bold">
          ⚡ DevVault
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
          <nav className="flex flex-col gap-1">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-muted"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-3 pt-3 border-t border-border">{children}</div>
        </div>
      )}
    </header>
  );
}
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

type Props = { items: { href: string; label: string }[]; onNavigate?: () => void };

function List({ items, onNavigate, path }: Props & { path: string }) {
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active =
          item.href === "/dashboard" ? path === item.href : path.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3.5 py-2.5 text-sm font-medium ${
              active ? "bg-white/15 text-white" : "text-muted-foreground hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Active(props: Props) {
  return <List {...props} path={usePathname()} />;
}

export default function NavLinks(props: Props) {
  return (
    <Suspense fallback={<List {...props} path="" />}>
      <Active {...props} />
    </Suspense>
  );
}
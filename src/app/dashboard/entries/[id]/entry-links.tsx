"use client";

import Link from "next/link";
import { useActionState, useTransition } from "react";
import type { LinkState } from "./link-actions";

export type LinkedEntry = { id: string; type: string; title: string };

export type LinkItem = {
  sourceId: string;
  targetId: string;
  label: string;
  other: LinkedEntry;
};

type EntryLinksProps = {
  links: LinkItem[];
  options: LinkedEntry[];
  addAction: (prevState: LinkState, formData: FormData) => Promise<LinkState>;
  removeAction: (sourceId: string, targetId: string) => Promise<void>;
};

const selectClass = "px-2 py-1.5 text-sm border border-border rounded-lg bg-background";

export default function EntryLinks({ links, options, addAction, removeAction }: EntryLinksProps) {
  const [state, formAction, adding] = useActionState(addAction, { error: null });
  const [removing, startTransition] = useTransition();

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">Linked entries</h2>

      {links.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No links yet.</p>}

      <ul className="mt-2 space-y-2">
        {links.map((link) => (
          <li key={link.other.id} className="flex items-center justify-between gap-3 text-sm">
            <span>
              <span className="text-muted-foreground">{link.label}: </span>
              <Link href={`/dashboard/entries/${link.other.id}`} className="hover:underline">
                {link.other.title}
              </Link>
            </span>
            <button
              onClick={() => startTransition(() => removeAction(link.sourceId, link.targetId))}
              disabled={removing}
              className="text-red-500 hover:underline disabled:opacity-50"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <form action={formAction} className="mt-4 flex flex-wrap items-center gap-2">
        <select name="relation" className={selectClass}>
          <option value="related">Related to</option>
          <option value="caused_by">Caused by</option>
        </select>
        <select name="target_id" className={`${selectClass} max-w-full`}>
          <option value="">Pick an entry</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              [{o.type}] {o.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={adding}
          className="px-3 py-1.5 text-sm font-medium bg-primary text-primary-foreground rounded-lg disabled:opacity-50"
        >
          {adding ? "Linking..." : "Link"}
        </button>
        {state.error && <span className="text-sm text-red-500">{state.error}</span>}
      </form>
    </section>
  );
}
"use client";

import { useActionState } from "react";
import type { EntryDetail } from "@/lib/types";
import type { UpdateState } from "./actions";

type EditFormProps = {
    entry: EntryDetail;
  tagNames: string[];
  // The Server Action, already bound to this entry's id
  action: (prevState: UpdateState, formData: FormData) => Promise<UpdateState>;
};

const initialState: UpdateState = { error: null, saved: false };

const fieldClass =
  "w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50";

export default function EditForm({ entry, tagNames, action }: EditFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label className="block text-sm font-medium mb-1.5">Root cause</label>
        <textarea
          name="root_cause"
          rows={3}
          defaultValue={entry.root_cause ?? ""}
          placeholder="What was actually causing it?"
          className={fieldClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Solution</label>
        <textarea
          name="solution"
          rows={3}
          defaultValue={entry.solution ?? ""}
          placeholder="How did you fix it?"
          className={fieldClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Lesson</label>
        <textarea
          name="lesson"
          rows={2}
          defaultValue={entry.lesson ?? ""}
          placeholder="What will you do differently next time?"
          className={fieldClass}
        />
      </div>

            <div>
        <label className="block text-sm font-medium mb-1.5">Tags</label>
        <input
          name="tags"
          defaultValue={tagNames.join(", ")}
          placeholder="jwt, auth, nextjs"
          className={fieldClass}
        />
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <label className="text-sm">
          Difficulty{" "}
          <select
            name="difficulty"
            defaultValue={entry.difficulty?.toString() ?? ""}
            className="ml-2 px-2 py-1.5 text-sm border border-border rounded-lg bg-background"
          >
            <option value="">–</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="resume_worthy" defaultChecked={entry.resume_worthy} />
          ⭐ Resume-worthy
        </label>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save details"}
        </button>
        {state.saved && !pending && <span className="text-sm text-green-600">Saved ✓</span>}
        {state.error && <span className="text-sm text-red-500">{state.error}</span>}
      </div>
    </form>
  );
}
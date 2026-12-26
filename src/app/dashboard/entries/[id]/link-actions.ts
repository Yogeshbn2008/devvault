"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type LinkState = {
  error: string | null;
};

const RELATIONS = ["related", "caused_by"];

export async function addLink(
  sourceId: string, // pre-filled with bind() on the page
  _prevState: LinkState,
  formData: FormData
): Promise<LinkState> {
  const targetId = String(formData.get("target_id") ?? "");
  const relation = String(formData.get("relation") ?? "");

  if (!targetId) {
    return { error: "Pick an entry to link." };
  }
  if (!RELATIONS.includes(relation)) {
    return { error: "Pick a relation type." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("entry_links")
    .insert({ source_id: sourceId, target_id: targetId, relation });

  if (error) {
    // 23505 = Postgres "unique violation": this pair already exists
    if (error.code === "23505") {
      return { error: "These two entries are already linked." };
    }
    return { error: error.message };
  }

  refresh();
  return { error: null };
}

export async function removeLink(sourceId: string, targetId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("entry_links")
    .delete()
    .eq("source_id", sourceId)
    .eq("target_id", targetId);

  if (error) {
    throw new Error(error.message);
  }

  refresh();
}
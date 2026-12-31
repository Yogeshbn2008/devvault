import { createClient } from "@/lib/supabase/server";
import AiSuggest from "./ai-suggest";

export default async function AiSection() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("entries")
    .select("id, title, what_happened, root_cause, solution, lesson")
    .order("created_at", { ascending: false })
    .limit(30);

  return data?.length ? <AiSuggest entries={data} /> : null;
}
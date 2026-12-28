import { createClient } from "@/lib/supabase/server";

export default async function DemoBanner() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims || data.claims.email !== process.env.DEMO_EMAIL) return null;

  return (
    <p className="mb-6 px-4 py-2 text-sm border border-border rounded-lg bg-muted">
      You&apos;re viewing a read-only demo. Changes won&apos;t be saved.
    </p>
  );
}
import { createClient } from "@/lib/supabase/server";

// SERVER component: reads the logged-in user from the cookies.
// "async" because it awaits Supabase — only Server Components can be async.
export default async function UserInfo() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  // full_name was saved in options.data during signup
  const fullName = claims?.user_metadata?.full_name ?? "No name";
  const email = claims?.email ?? "";

  return (
    <div>
      <p className="text-sm font-medium">{fullName}</p>
      <p className="text-xs text-muted-foreground">{email}</p>
    </div>
  );
}
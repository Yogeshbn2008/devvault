import { createBrowserClient } from "@supabase/ssr";
// These come from your .env.local file
// The ! at the end tells TypeScript: "I know this value exists, trust me"
// Without it, TypeScript warns that env vars could be undefined
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

// Browser client, used inside "use client" components.
// It stores the login session in COOKIES (not localStorage),
// so the Next.js server can also see who is logged in.
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
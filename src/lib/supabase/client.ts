import { createClient } from "@supabase/supabase-js";

// These come from your .env.local file
// The ! at the end tells TypeScript: "I know this value exists, trust me"
// Without it, TypeScript warns that env vars could be undefined
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// createClient creates a connection to your Supabase project
// Think of it like mongoose.connect() in CodeTrack, but for PostgreSQL
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
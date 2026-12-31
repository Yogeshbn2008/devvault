import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

// Server client, used in Server Components, Server Actions and Route Handlers.
// It reads the login session from the request's cookies.
// "async" because cookies() is async in Next.js 15+.
export async function createClient() {
  await connection(); // run per request, so reading the clock is fine
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        // Give Supabase every cookie from the request
        getAll() {
          return cookieStore.getAll();
        },
        // Supabase calls this when it wants to save new cookies
        // (e.g. a refreshed login token).
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Components are not allowed to set cookies.
            // That's OK: proxy.ts refreshes the session on every request.
          }
        },
      },
    }
  );
}
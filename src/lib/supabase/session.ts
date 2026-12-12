import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Runs on EVERY request (called from src/proxy.ts).
// Job 1: refresh the login session if it's about to expire.
// Job 2: send logged-out users away from /dashboard.
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          // Put the new cookies on the request (so the page sees them)...
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          // ...and on the response (so the browser saves them).
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
          // No-cache headers, so a CDN never caches someone's session.
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          );
        },
      },
    }
  );

  // IMPORTANT: no code between createServerClient and getClaims().
  // getClaims() verifies the login token and refreshes it if needed.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  // Logged out + trying to open the dashboard → go to /login
  if (!user && request.nextUrl.pathname.startsWith("/dashboard")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

   // Logged in + opening /login or /signup → go straight to the dashboard
  const path = request.nextUrl.pathname;
  if (user && (path === "/login" || path === "/signup")) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // Return supabaseResponse as-is, or the refreshed cookies get lost.
  return supabaseResponse;
}
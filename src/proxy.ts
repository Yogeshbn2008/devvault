import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/session";

// proxy.ts runs on the server BEFORE any page renders.
// (In Next.js 15 and earlier this file was called middleware.ts.)
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

// Which URLs the proxy runs on: everything except static files and images.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
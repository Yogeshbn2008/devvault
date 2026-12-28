"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// CLIENT component: it has an onClick, so it must run in the browser.
export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut({ scope: "local" }); // deletes the session cookies
    router.push("/login");
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
    >
      Log out
    </button>
  );
}
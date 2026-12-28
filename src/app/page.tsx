// This is a SERVER COMPONENT by default in Next.js App Router
// That means: this code runs on the server, NOT in the browser
// The HTML is generated on the server and sent to the browser ready to display
//
// In CodeTrack (React + Vite), ALL components run in the browser.
// In Next.js, components are server-side by default.
// You add "use client" at the top ONLY when you need browser features:
//   - useState, useEffect (React hooks)
//   - onClick, onChange (event handlers)
//   - Browser APIs (localStorage, window, etc.)


import Link from "next/link";
import TryDemoButton from "./try-demo-button";

// Link is Next.js's replacement for <a> tags
// It pre-fetches the destination page, so navigation feels instant
// Compare with CodeTrack: you used React Router's <Link to="/dashboard">
// Here it's: <Link href="/dashboard">

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* ===== NAVBAR ===== */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-primary">⚡</span>
          <span className="text-xl font-bold">DevVault</span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
          >
            Sign up
          </Link>
        </div>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <main className="flex flex-col items-center justify-center flex-1 px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-sm font-medium rounded-full bg-muted text-muted-foreground">
          🚀 Built for software interns
        </div>

        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
          Every ticket you solve becomes{" "}
          <span className="text-primary">knowledge</span>
        </h1>

        <p className="max-w-xl mt-6 text-lg text-muted-foreground leading-relaxed">
          Capture what you worked on, how you debugged it, and what you learned.
          Turn your internship experience into reusable technical knowledge and
          interview-ready stories.
        </p>

        <div className="flex flex-col gap-3 mt-10 sm:flex-row">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
          >
            Get started — it&apos;s free
          </Link>
          <TryDemoButton />
          <Link
            href="#features"
            className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors"
          >
            See how it works
          </Link>
        </div>
      </main>

      {/* ===== FEATURES SECTION ===== */}
      <section id="features" className="px-6 py-24 bg-muted/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">
            Everything your notebook can&apos;t do
          </h2>
          <p className="text-center text-muted-foreground mb-16 max-w-2xl mx-auto">
            DevVault connects your tickets, bugs, and learnings so nothing gets
            lost after the internship ends.
          </p>

          <div className="grid gap-8 md:grid-cols-3">
            {/* Feature Card 1 */}
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="text-2xl mb-3">📋</div>
              <h3 className="text-lg font-semibold mb-2">Ticket Journal</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Record every ticket with the problem, debugging steps, root
                cause, and solution — not just &quot;fixed auth bug&quot;.
              </p>
            </div>

            {/* Feature Card 2 */}
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="text-2xl mb-3">🔍</div>
              <h3 className="text-lg font-semibold mb-2">Debugging Vault</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Build a personal debugging knowledge base. Search &quot;have I
                seen a timeout like this before?&quot; and find the answer.
              </p>
            </div>

            {/* Feature Card 3 */}
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="text-2xl mb-3">📄</div>
              <h3 className="text-lg font-semibold mb-2">Resume Builder</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Flag entries as resume-worthy. When it&apos;s time to apply,
                your accomplishments are already documented.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="px-6 py-8 text-center text-sm text-muted-foreground border-t border-border">
        Built by Yogesh &middot; DevVault &copy; 2026
      </footer>
    </div>
  );
}

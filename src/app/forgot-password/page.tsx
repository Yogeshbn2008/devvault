"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/confirm`,
    });
    setSending(false);
    // Same message whether or not the account exists
    setMessage(error ? error.message : "If that account exists, a reset link is on its way.");
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-2xl font-bold">Reset your password</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="email"
          required
          aria-label="Email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-border bg-card px-3 py-2"
        />
        <button disabled={sending} className="w-full rounded-lg bg-primary py-2 text-primary-foreground disabled:opacity-50">
          {sending ? "Sending..." : "Send reset link"}
        </button>
      </form>
      {message && <p className="mt-3 text-sm">{message}</p>}
      <Link href="/login" className="mt-4 inline-block text-sm text-primary">Back to login</Link>
    </main>
  );
}
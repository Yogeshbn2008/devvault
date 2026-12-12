"use client";

import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    // Clipboard API: only available in the browser, hence "use client"
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors"
    >
      {copied ? "Copied ✓" : "📋 Copy all as Markdown"}
    </button>
  );
}
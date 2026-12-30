"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function ShareButton({ scenarioId }: { scenarioId: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    const url = `${window.location.origin}/scenario/${scenarioId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-emerald-600" /> Copied link!
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4" /> Copy Shareable URL
        </>
      )}
    </button>
  );
}

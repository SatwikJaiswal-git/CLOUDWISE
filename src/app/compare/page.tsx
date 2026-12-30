import { Suspense } from "react";
import { CompareClient } from "@/components/CompareClient";

export default function ComparePage() {
  return (
    <div className="space-y-6">
      <section className="card p-6 sm:p-8">
        <div className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#A855F7]">
          {"{ side-by-side analysis }"}
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#141414] sm:text-4xl">
          Compare scenarios<span className="text-[#FF6A3D]">.</span>
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Pick any two saved scenarios from Neon Postgres to compare recommendations, costs, waste, and SLA breaches.
        </p>
      </section>
      <Suspense
        fallback={
          <div className="card p-8 text-center text-sm text-neutral-500">
            Loading comparison...
          </div>
        }
      >
        <CompareClient />
      </Suspense>
    </div>
  );
}

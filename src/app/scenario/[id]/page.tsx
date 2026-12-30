import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, GitCompareArrows } from "lucide-react";
import { getScenarioById, isDatabaseConfigured } from "@/lib/db";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import { ShareButton } from "@/components/ShareButton";

export const dynamic = "force-dynamic";

export default async function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isDatabaseConfigured()) {
    return (
      <div className="card p-8 text-center">
        <h1 className="text-xl font-extrabold text-[#141414]">Database Not Configured</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Set <code className="rounded bg-[#141414] px-1.5 py-0.5 font-mono text-xs text-white">DATABASE_URL</code> (Neon Postgres) to view saved scenarios.
        </p>
        <Link href="/" className="btn-ink mt-5">
          <ArrowLeft className="h-4 w-4" /> Back to Advisor
        </Link>
      </div>
    );
  }

  const scenario = await getScenarioById(id);
  if (!scenario) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B82F6] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Advisor
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#141414] sm:text-3xl">
            {scenario.name}<span className="text-[#FF6A3D]">.</span>
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-xs text-neutral-500">
            <span>ID: {scenario.id}</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(scenario.createdAt).toLocaleString("en-IN")}
            </span>
            <span>{scenario.input.users.toLocaleString("en-IN")} users</span>
            <span>{scenario.input.storageGb} GB storage</span>
            <span>{scenario.input.dataOutGb} GB transfer</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ShareButton scenarioId={scenario.id} />
          <Link href={`/compare?a=${scenario.id}`} className="btn-ink">
            <GitCompareArrows className="h-4 w-4" /> Compare
          </Link>
        </div>
      </section>

      <ResultsDashboard estimate={scenario.result} />
    </div>
  );
}

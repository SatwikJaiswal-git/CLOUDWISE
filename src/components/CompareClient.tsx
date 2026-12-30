"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertCircle, ExternalLink, GitCompareArrows, Loader2 } from "lucide-react";
import { formatInr, type EstimateResult } from "@/lib/engine";
import type { WorkloadInput } from "@/lib/validation";

interface ScenarioItem {
  id: string;
  name: string;
  input: WorkloadInput;
  result: EstimateResult;
  createdAt: string;
}

export function CompareClient() {
  const searchParams = useSearchParams();
  const [scenarios, setScenarios] = useState<ScenarioItem[]>([]);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [idA, setIdA] = useState<string>(searchParams.get("a") || "");
  const [idB, setIdB] = useState<string>(searchParams.get("b") || "");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/scenarios");
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to load saved scenarios.");
          return;
        }
        setDbConfigured(data.databaseConfigured !== false);
        const list: ScenarioItem[] = data.scenarios || [];
        setScenarios(list);
        if (!idA && list[0]) setIdA(list[0].id);
        if (!idB && list[1]) setIdB(list[1].id);
      } catch {
        setError("Network error while fetching saved scenarios.");
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scenarioA = scenarios.find((s) => s.id === idA);
  const scenarioB = scenarios.find((s) => s.id === idB);

  if (loading) {
    return (
      <div className="card flex items-center justify-center gap-2 p-12 text-sm text-neutral-600">
        <Loader2 className="h-5 w-5 animate-spin text-[#3B82F6]" />
        Loading saved scenarios...
      </div>
    );
  }

  if (error) {
    return (
      <div className="card flex items-center gap-2 border-[#FF6A3D]/40 bg-[#FF6A3D]/10 p-6 text-sm text-[#141414]">
        <AlertCircle className="h-5 w-5 shrink-0 text-[#FF6A3D]" />
        {error}
      </div>
    );
  }

  if (!dbConfigured) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-extrabold text-[#141414]">Cloud Database Not Connected Yet</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Add your Neon Postgres <code className="rounded bg-[#141414] px-1.5 py-0.5 font-mono text-xs text-white">DATABASE_URL</code> in{" "}
          <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-xs">.env.local</code> or Vercel Environment Variables to save and compare scenarios.
        </p>
        <Link href="/" className="btn-ink mt-5">
          Back to Advisor
        </Link>
      </div>
    );
  }

  if (scenarios.length < 2) {
    return (
      <div className="card p-8 text-center">
        <GitCompareArrows className="mx-auto h-10 w-10 text-neutral-400" />
        <h2 className="mt-3 text-lg font-extrabold text-[#141414]">
          Save at least 2 scenarios to compare
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          You currently have {scenarios.length} saved scenario{scenarios.length === 1 ? "" : "s"}.
        </p>
        <Link href="/" className="btn-ink mt-5">
          Create a Scenario
        </Link>
      </div>
    );
  }

  const comparisonChartData =
    scenarioA && scenarioB
      ? scenarioA.result.costBreakdown.map((optA, idx) => {
          const optB = scenarioB.result.costBreakdown[idx];
          return {
            option: optA.label
              .replace(" Server", "")
              .replace(" App Instances", "")
              .replace(" Subscription", ""),
            [scenarioA.name]: Math.round(optA.totalMonthlyInr),
            [scenarioB.name]: Math.round(optB?.totalMonthlyInr ?? 0),
          };
        })
      : [];

  return (
    <div className="space-y-6">
      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <div>
          <label className="label-text" htmlFor="scenarioA">Scenario A</label>
          <select
            id="scenarioA"
            value={idA}
            onChange={(e) => setIdA(e.target.value)}
            className="input-field"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.id})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-text" htmlFor="scenarioB">Scenario B</label>
          <select
            id="scenarioB"
            value={idB}
            onChange={(e) => setIdB(e.target.value)}
            className="input-field"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {scenarioA && scenarioB && (
        <>
          <div className="card overflow-x-auto p-6">
            <h2 className="mb-4 border-b-2 border-[#141414] pb-3 text-xl font-extrabold text-[#141414]">
              Side-by-Side Summary
            </h2>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/15 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  <th className="py-2.5 pr-4">Metric</th>
                  <th className="py-2.5 pr-4">
                    <Link
                      href={`/scenario/${scenarioA.id}`}
                      className="inline-flex items-center gap-1 text-[#3B82F6] hover:underline"
                    >
                      {scenarioA.name} <ExternalLink className="h-3 w-3" />
                    </Link>
                  </th>
                  <th className="py-2.5">
                    <Link
                      href={`/scenario/${scenarioB.id}`}
                      className="inline-flex items-center gap-1 text-[#34B87E] hover:underline"
                    >
                      {scenarioB.name} <ExternalLink className="h-3 w-3" />
                    </Link>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-neutral-600">Service Model</td>
                  <td className="py-2.5 pr-4 font-bold text-[#141414]">
                    {scenarioA.result.recommendation.serviceModel}
                  </td>
                  <td className="py-2.5 font-bold text-[#141414]">
                    {scenarioB.result.recommendation.serviceModel}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-neutral-600">Deployment Model</td>
                  <td className="py-2.5 pr-4 font-bold text-[#141414]">
                    {scenarioA.result.recommendation.deploymentModel}
                  </td>
                  <td className="py-2.5 font-bold text-[#141414]">
                    {scenarioB.result.recommendation.deploymentModel}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-neutral-600">Users / Storage / Transfer</td>
                  <td className="py-2.5 pr-4 text-neutral-700">
                    {scenarioA.input.users.toLocaleString("en-IN")} · {scenarioA.input.storageGb} GB ·{" "}
                    {scenarioA.input.dataOutGb} GB
                  </td>
                  <td className="py-2.5 text-neutral-700">
                    {scenarioB.input.users.toLocaleString("en-IN")} · {scenarioB.input.storageGb} GB ·{" "}
                    {scenarioB.input.dataOutGb} GB
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-neutral-600">Peak Traffic</td>
                  <td className="py-2.5 pr-4 text-neutral-700">
                    {scenarioA.result.elasticity.peakRps} req/s ({scenarioA.result.elasticity.peakToAverageRatio}×)
                  </td>
                  <td className="py-2.5 text-neutral-700">
                    {scenarioB.result.elasticity.peakRps} req/s ({scenarioB.result.elasticity.peakToAverageRatio}×)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-neutral-600">Over-Provisioning Waste</td>
                  <td className="py-2.5 pr-4 text-neutral-700">
                    {scenarioA.result.elasticity.overProvisioningWastePct.toFixed(1)}%
                  </td>
                  <td className="py-2.5 text-neutral-700">
                    {scenarioB.result.elasticity.overProvisioningWastePct.toFixed(1)}%
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-neutral-600">Saved by Scaling</td>
                  <td className="py-2.5 pr-4 font-bold text-[#34B87E]">
                    {formatInr(scenarioA.result.elasticity.moneySavedByScalingMonthlyInr)}/mo
                  </td>
                  <td className="py-2.5 font-bold text-[#34B87E]">
                    {formatInr(scenarioB.result.elasticity.moneySavedByScalingMonthlyInr)}/mo
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-neutral-600">SLA Breach Hours</td>
                  <td className="py-2.5 pr-4 font-bold text-[#FF6A3D]">
                    {scenarioA.result.elasticity.slaBreachCount} hrs
                  </td>
                  <td className="py-2.5 font-bold text-[#FF6A3D]">
                    {scenarioB.result.elasticity.slaBreachCount} hrs
                  </td>
                </tr>
                {scenarioA.result.costBreakdown.map((optA, idx) => {
                  const optB = scenarioB.result.costBreakdown[idx];
                  return (
                    <tr key={optA.id} className="bg-[#FAF9F7]">
                      <td className="py-2.5 pr-4 font-medium text-neutral-700">
                        {optA.label} (Total/mo)
                      </td>
                      <td className="py-2.5 pr-4 font-extrabold text-[#141414]">
                        {formatInr(optA.totalMonthlyInr)}
                      </td>
                      <td className="py-2.5 font-extrabold text-[#141414]">
                        {formatInr(optB?.totalMonthlyInr ?? 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="card p-6">
            <h2 className="mb-4 border-b-2 border-[#141414] pb-3 text-xl font-extrabold text-[#141414]">
              Monthly Total Cost Comparison
            </h2>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChartData} margin={{ top: 10, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="option"
                    tick={{ fontSize: 12, fill: "#141414", fontWeight: 600 }}
                    axisLine={{ stroke: "#141414", strokeWidth: 1.5 }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                    tick={{ fontSize: 12, fill: "#6B7280" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip formatter={(value: number) => formatInr(value)} />
                  <Legend wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                  <Bar dataKey={scenarioA.name} fill="#3B82F6" radius={[8, 8, 0, 0]} />
                  <Bar dataKey={scenarioB.name} fill="#34B87E" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

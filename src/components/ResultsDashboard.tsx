"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Globe,
  IndianRupee,
  TrendingDown,
  Zap,
} from "lucide-react";
import { formatInr, type EstimateResult } from "@/lib/engine";

interface ResultsDashboardProps {
  estimate: EstimateResult;
}

export function ResultsDashboard({ estimate }: ResultsDashboardProps) {
  const { recommendation, costBreakdown, elasticity, cheapestOptionId } = estimate;
  const cheapest = costBreakdown.find((c) => c.id === cheapestOptionId) ?? costBreakdown[0];

  const costChartData = costBreakdown.map((item) => ({
    name: item.label
      .replace(" Server", "")
      .replace(" App Instances", "")
      .replace(" Subscription", ""),
    Compute: Math.round(item.computeMonthlyInr),
    Storage: Math.round(item.storageMonthlyInr),
    Transfer: Math.round(item.transferMonthlyInr),
  }));

  const breachPoints = elasticity.hourlySeries.filter((p) => p.slaBreach);

  return (
    <div className="space-y-6">
      {/* Bold Ink Recommendation Card (DSM-style high contrast) */}
      <section className="card overflow-hidden">
        <div className="relative bg-[#141414] px-6 py-6 text-white sm:px-7">
          {/* Playful geometric accent shapes in top-right */}
          <svg
            className="pointer-events-none absolute right-0 top-0 h-full w-48 opacity-90"
            viewBox="0 0 180 120"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="150" cy="24" r="38" fill="#3B82F6" opacity="0.28" />
            <circle cx="122" cy="108" r="30" fill="#FF6A3D" opacity="0.32" />
            <path d="M180 70A32 32 0 0 0 148 102H180V70Z" fill="#34B87E" opacity="0.45" />
          </svg>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#34B87E]">
                {"{ recommended stack }"}
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {recommendation.serviceModel}{" "}
                <span className="text-[#FF6A3D]">·</span>{" "}
                {recommendation.deploymentModel} Cloud
              </h2>
            </div>

            <div className="rounded-2xl bg-white px-5 py-3 text-right text-[#141414] shadow-soft">
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">
                Cheapest Monthly
              </div>
              <div className="text-xl font-extrabold">
                {formatInr(cheapest.totalMonthlyInr)}
                <span className="text-xs font-semibold text-neutral-400">/mo</span>
              </div>
              <div className="text-[11px] font-semibold text-[#34B87E]">{cheapest.label}</div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-6 md:grid-cols-2">
          <div className="rounded-2xl border border-black/10 bg-[#FAF9F7] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#141414]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3B82F6] text-white">
                <Cpu className="h-3.5 w-3.5" />
              </span>
              {recommendation.serviceModel}
              <span className="ml-auto rounded-full bg-[#3B82F6]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#3B82F6]">
                Rule {recommendation.serviceRuleId}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
              {recommendation.serviceReason}
            </p>
          </div>

          <div className="rounded-2xl border border-black/10 bg-[#FAF9F7] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#141414]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#34B87E] text-white">
                <Globe className="h-3.5 w-3.5" />
              </span>
              {recommendation.deploymentModel}
              <span className="ml-auto rounded-full bg-[#34B87E]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#34B87E]">
                Rule {recommendation.deploymentRuleId}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
              {recommendation.deploymentReason}
            </p>
          </div>
        </div>
      </section>

      {/* Playful KPI Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            <span className="h-2.5 w-2.5 rounded-full bg-[#34B87E]" />
            Waste Avoided
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#141414]">
            {elasticity.overProvisioningWastePct.toFixed(1)}%
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
            <TrendingDown className="h-3.5 w-3.5 text-[#34B87E]" />
            vs {elasticity.peakInstances} fixed peak
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
            Saved / Month
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#141414]">
            {formatInr(elasticity.moneySavedByScalingMonthlyInr)}
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
            <IndianRupee className="h-3.5 w-3.5 text-[#3B82F6]" />
            by elastic scaling
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]" />
            Peak / Avg
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#141414]">
            {elasticity.peakToAverageRatio.toFixed(2)}×
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
            <Zap className="h-3.5 w-3.5 text-[#D97706]" />
            {elasticity.peakRps} / {elasticity.averageRps} rps
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                elasticity.slaBreachCount > 0 ? "bg-[#FF6A3D]" : "bg-[#34B87E]"
              }`}
            />
            SLA Breaches
          </div>
          <div
            className={`mt-2 text-2xl font-extrabold ${
              elasticity.slaBreachCount > 0 ? "text-[#FF6A3D]" : "text-[#34B87E]"
            }`}
          >
            {elasticity.slaBreachCount} hrs
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
            {elasticity.slaBreachCount > 0 ? (
              <AlertTriangle className="h-3.5 w-3.5 text-[#FF6A3D]" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-[#34B87E]" />
            )}
            {estimate.parameters.scaleUpDelayHours}h scale-up delay
          </div>
        </div>
      </section>

      {/* Monthly Cost Comparison Chart + Table */}
      <section className="card p-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#141414] pb-3">
          <div>
            <h3 className="text-xl font-extrabold tracking-tight text-[#141414]">
              30-Day Monthly Cost Breakdown
            </h3>
            <p className="text-xs text-neutral-500">
              Compute, storage (₹2/GB-mo), and data transfer out (₹5/GB) separated.
            </p>
          </div>
          <span className="rounded-full bg-[#141414] px-3 py-1 font-mono text-[11px] font-bold text-white">
            720 hrs / mo
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={costChartData} margin={{ top: 10, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#E5E7EB" vertical={false} />
              <XAxis
                dataKey="name"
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
              <Tooltip
                formatter={(value: number) => formatInr(value)}
                contentStyle={{
                  borderRadius: 16,
                  border: "1px solid rgba(20,20,20,0.12)",
                  boxShadow: "0 16px 36px -12px rgba(20,20,20,0.15)",
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
              <Bar dataKey="Compute" stackId="a" fill="#3B82F6" />
              <Bar dataKey="Storage" stackId="a" fill="#34B87E" />
              <Bar dataKey="Transfer" stackId="a" fill="#FBBF24" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                <th className="py-2.5 pr-4">Option</th>
                <th className="py-2.5 pr-4">Sizing</th>
                <th className="py-2.5 pr-4 text-right">Compute</th>
                <th className="py-2.5 pr-4 text-right">Storage</th>
                <th className="py-2.5 pr-4 text-right">Transfer</th>
                <th className="py-2.5 text-right">Total / mo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {costBreakdown.map((item) => {
                const isCheapest = item.id === cheapestOptionId;
                return (
                  <tr
                    key={item.id}
                    className={
                      isCheapest ? "bg-[#34B87E]/10" : "hover:bg-[#FAF9F7]"
                    }
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2 font-bold text-[#141414]">
                        {item.label}
                        {isCheapest && (
                          <span className="rounded-full bg-[#34B87E] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                            Best
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-500">{item.notes}</div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-neutral-600">{item.instanceLabel}</td>
                    <td className="py-3 pr-4 text-right font-semibold text-[#141414]">
                      {formatInr(item.computeMonthlyInr)}
                    </td>
                    <td className="py-3 pr-4 text-right text-neutral-600">
                      {formatInr(item.storageMonthlyInr)}
                    </td>
                    <td className="py-3 pr-4 text-right text-neutral-600">
                      {formatInr(item.transferMonthlyInr)}
                    </td>
                    <td className="py-3 text-right font-extrabold text-[#141414]">
                      {formatInr(item.totalMonthlyInr)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Elasticity Simulator Chart */}
      <section className="card p-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#141414] pb-3">
          <div>
            <h3 className="text-xl font-extrabold tracking-tight text-[#141414]">
              24-Hour Elasticity Simulator
            </h3>
            <p className="text-xs text-neutral-500">
              <strong>{elasticity.unitLabel}</strong> ({elasticity.unitCapacityRps} req/s @ ₹
              {elasticity.unitHourlyRateInr}/hr) ·{" "}
              {Math.round(estimate.parameters.targetUtilisation * 100)}% target utilisation ·{" "}
              {estimate.parameters.scaleUpDelayHours}h scale-up delay
            </p>
          </div>
          <div className="rounded-full bg-[#FAF9F7] px-3 py-1 font-mono text-[11px] font-semibold text-[#141414]">
            Elastic {elasticity.elasticInstanceHoursPerDay}h vs Fixed{" "}
            {elasticity.fixedInstanceHoursPerDay}h
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={elasticity.hourlySeries}
              margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="4 4" stroke="#E5E7EB" vertical={false} />
              <XAxis
                dataKey="hourLabel"
                tick={{ fontSize: 11, fill: "#141414", fontWeight: 500 }}
                axisLine={{ stroke: "#141414", strokeWidth: 1.5 }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#6B7280" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 16,
                  border: "1px solid rgba(20,20,20,0.12)",
                  boxShadow: "0 16px 36px -12px rgba(20,20,20,0.15)",
                }}
                formatter={(value: number, name: string) => [value, name]}
              />
              <Legend wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
              <Line
                type="stepAfter"
                dataKey="fixedPeakInstances"
                name="Fixed Peak Provisioning"
                stroke="#94A3B8"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={false}
              />
              <Bar
                dataKey="neededInstances"
                name="Instances Needed"
                fill="#BFDBFE"
                radius={[6, 6, 0, 0]}
              />
              <Line
                type="stepAfter"
                dataKey="activeInstances"
                name="Active (with 1h delay)"
                stroke="#3B82F6"
                strokeWidth={2.5}
                dot={{ r: 2.5, fill: "#3B82F6" }}
              />
              {breachPoints.map((pt) => (
                <ReferenceDot
                  key={pt.hour}
                  x={pt.hourLabel}
                  y={pt.activeInstances}
                  r={6}
                  fill="#FF6A3D"
                  stroke="#FFFFFF"
                  strokeWidth={2.5}
                />
              ))}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* SLA Breaches List */}
        <div className="mt-5">
          {breachPoints.length === 0 ? (
            <div className="flex items-center gap-2 rounded-2xl border border-[#34B87E]/40 bg-[#34B87E]/15 px-4 py-3 text-sm font-medium text-[#141414]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34B87E]" />
              Zero SLA breach hours! Active capacity covers every hour of this curve.
            </div>
          ) : (
            <div className="rounded-2xl border border-[#FF6A3D]/40 bg-[#FF6A3D]/10 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#141414]">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#FF6A3D]" />
                {breachPoints.length} SLA breach hour{breachPoints.length > 1 ? "s" : ""} caused by{" "}
                {estimate.parameters.scaleUpDelayHours}-hour scale-up delay
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {breachPoints.map((pt) => (
                  <span
                    key={pt.hour}
                    className="rounded-full border border-[#FF6A3D]/30 bg-white px-3 py-1 font-mono text-xs font-semibold text-[#141414]"
                  >
                    <strong className="text-[#FF6A3D]">{pt.hourLabel}</strong> · {pt.rps} rps ·{" "}
                    {pt.activeInstances}/{pt.neededInstances} inst
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

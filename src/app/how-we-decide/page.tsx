import {
  DECISION_RULES,
  RATE_CARD,
  SYSTEM_PARAMETERS,
} from "@/config/cloudwise";

export default function HowWeDecidePage() {
  const serviceRules = DECISION_RULES.filter((r) => r.category === "Service Model");
  const deploymentRules = DECISION_RULES.filter((r) => r.category === "Deployment Model");

  return (
    <div className="space-y-8">
      <section className="card p-6 sm:p-10">
        <div className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#34B87E]">
          {"{ transparent rule engine }"}
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#141414] sm:text-5xl">
          How we decide<span className="text-[#FF6A3D]">.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          Every recommendation, cost estimate, and scaling simulation in CloudWise is deterministic and driven by one single config file:{" "}
          <code className="rounded-lg bg-[#141414] px-2 py-0.5 font-mono text-xs text-white">
            src/config/cloudwise.ts
          </code>
        </p>
      </section>

      {/* System Parameters */}
      <section className="card p-6">
        <div className="flex items-center justify-between border-b-2 border-[#141414] pb-3">
          <h2 className="text-xl font-extrabold tracking-tight text-[#141414]">
            System Parameters
          </h2>
          <span className="font-mono text-xs font-bold text-[#FF6A3D]">01</span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-black/10 bg-[#FAF9F7] p-5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
              Target Utilisation
            </div>
            <div className="mt-2 text-4xl font-extrabold text-[#141414]">
              {Math.round(SYSTEM_PARAMETERS.targetUtilisation * 100)}%
            </div>
            <p className="mt-1 text-xs text-neutral-500">per instance capacity</p>
          </div>
          <div className="rounded-2xl border border-black/10 bg-[#FAF9F7] p-5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <span className="h-2.5 w-2.5 rounded-full bg-[#34B87E]" />
              Minimum Instances
            </div>
            <div className="mt-2 text-4xl font-extrabold text-[#141414]">
              {SYSTEM_PARAMETERS.minInstances}
            </div>
            <p className="mt-1 text-xs text-neutral-500">running at every hour</p>
          </div>
          <div className="rounded-2xl border border-black/10 bg-[#FAF9F7] p-5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF6A3D]" />
              Scale-up Delay
            </div>
            <div className="mt-2 text-4xl font-extrabold text-[#141414]">
              {SYSTEM_PARAMETERS.scaleUpDelayHours} hr
            </div>
            <p className="mt-1 text-xs text-neutral-500">serves traffic from the next hour</p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-[#141414] px-5 py-4 text-sm text-white">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
            Formula ·{" "}
          </span>
          <code className="font-mono text-xs sm:text-sm">
            instances_needed = max(min_instances, ceiling(req_per_sec ÷ (capacity × target_utilisation)))
          </code>
        </div>
      </section>

      {/* Service Model Rules */}
      <section className="card p-6">
        <div className="flex items-center justify-between border-b-2 border-[#141414] pb-3">
          <h2 className="text-xl font-extrabold tracking-tight text-[#141414]">
            Service Model Rules
          </h2>
          <span className="font-mono text-xs font-bold text-[#3B82F6]">02</span>
        </div>
        <div className="mt-4 space-y-3">
          {serviceRules.map((rule) => (
            <div
              key={rule.id}
              className="rounded-2xl border border-black/10 bg-[#FAF9F7] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2.5 text-sm font-bold text-[#141414]">
                  <span className="rounded-full bg-[#3B82F6] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    {rule.id}
                  </span>
                  {rule.condition}
                </span>
                <span className="rounded-full bg-[#141414] px-3 py-0.5 text-xs font-bold text-white">
                  → {rule.recommendation}
                </span>
              </div>
              <p className="mt-2 text-sm text-neutral-600">{rule.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Deployment Model Rules */}
      <section className="card p-6">
        <div className="flex items-center justify-between border-b-2 border-[#141414] pb-3">
          <h2 className="text-xl font-extrabold tracking-tight text-[#141414]">
            Deployment Model Rules
          </h2>
          <span className="font-mono text-xs font-bold text-[#34B87E]">03</span>
        </div>
        <div className="mt-4 space-y-3">
          {deploymentRules.map((rule) => (
            <div
              key={rule.id}
              className="rounded-2xl border border-black/10 bg-[#FAF9F7] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2.5 text-sm font-bold text-[#141414]">
                  <span className="rounded-full bg-[#34B87E] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    {rule.id}
                  </span>
                  {rule.condition}
                </span>
                <span className="rounded-full bg-[#141414] px-3 py-0.5 text-xs font-bold text-white">
                  → {rule.recommendation}
                </span>
              </div>
              <p className="mt-2 text-sm text-neutral-600">{rule.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Rate Card */}
      <section className="card p-6">
        <div className="flex items-center justify-between border-b-2 border-[#141414] pb-3">
          <h2 className="text-xl font-extrabold tracking-tight text-[#141414]">
            ABES Cloud Rate Card
          </h2>
          <span className="font-mono text-xs font-bold text-[#A855F7]">04</span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                <th className="py-2.5 pr-4">Option</th>
                <th className="py-2.5 pr-4">Price</th>
                <th className="py-2.5">Capacity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {RATE_CARD.iaasVms.map((vm) => (
                <tr key={vm.id}>
                  <td className="py-3 pr-4 font-bold text-[#141414]">{vm.name}</td>
                  <td className="py-3 pr-4 text-neutral-700">₹{vm.hourlyRateInr} per hour</td>
                  <td className="py-3 text-neutral-600">{vm.capacityRps} req/s</td>
                </tr>
              ))}
              <tr>
                <td className="py-3 pr-4 font-bold text-[#141414]">Reserved IaaS (any size)</td>
                <td className="py-3 pr-4 text-neutral-700">
                  40% off, charged for all {SYSTEM_PARAMETERS.hoursInMonth} hours/month
                </td>
                <td className="py-3 text-neutral-600">Same as on-demand</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-[#141414]">{RATE_CARD.paas.name}</td>
                <td className="py-3 pr-4 text-neutral-700">
                  ₹{RATE_CARD.paas.hourlyRateInr} per hour, scales one instance at a time
                </td>
                <td className="py-3 text-neutral-600">{RATE_CARD.paas.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-[#141414]">{RATE_CARD.saas.name}</td>
                <td className="py-3 pr-4 text-neutral-700">
                  ₹{RATE_CARD.saas.perUserMonthlyInr} per user per month
                </td>
                <td className="py-3 text-neutral-600">Unlimited</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-[#141414]">{RATE_CARD.onPremise.name}</td>
                <td className="py-3 pr-4 text-neutral-700">
                  ₹2,40,000 over 36 months + ₹3,000/month power &amp; upkeep
                </td>
                <td className="py-3 text-neutral-600">{RATE_CARD.onPremise.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-[#141414]">Storage</td>
                <td className="py-3 pr-4 text-neutral-700">
                  ₹{RATE_CARD.storagePerGbMonthInr} per GB-month
                </td>
                <td className="py-3 text-neutral-600">—</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-[#141414]">Data transfer out</td>
                <td className="py-3 pr-4 text-neutral-700">
                  ₹{RATE_CARD.dataTransferOutPerGbInr} per GB
                </td>
                <td className="py-3 text-neutral-600">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

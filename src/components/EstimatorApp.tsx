"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  ExternalLink,
  Loader2,
  Sparkles,
} from "lucide-react";
import { DEFAULT_WORKLOAD, WORKLOAD_TEMPLATES } from "@/config/templates";
import { estimateWorkload } from "@/lib/engine";
import { workloadInputSchema, type WorkloadInput } from "@/lib/validation";
import { ResultsDashboard } from "./ResultsDashboard";

/** Tiny geometric icons inspired by the DSM design system template */
function TemplateGeoIcon({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M2 2L14 14L2 26V2Z" fill="#A855F7" />
        <circle cx="19" cy="9" r="6" fill="#FF6A3D" />
        <path d="M14 14L26 26H14V14Z" fill="#34B87E" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="9" cy="10" r="6" fill="#FF6A3D" />
        <circle cx="19" cy="10" r="6" fill="#A855F7" />
        <path d="M4 15H24L14 26L4 15Z" fill="#FBBF24" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M2 2L14 14H2V2Z" fill="#34B87E" />
        <circle cx="9" cy="20" r="6" fill="#FBBF24" />
        <path d="M14 14L26 26H14V14Z" fill="#3B82F6" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="12" height="22" rx="6" fill="#3B82F6" />
      <circle cx="21" cy="8" r="5" fill="#FBBF24" />
      <path d="M15 26A11 11 0 0 1 26 15V26H15Z" fill="#FF6A3D" />
    </svg>
  );
}

/** Playful geometric hero illustration echoing the DSM / Rotation / Nunito templates */
function HeroGeometricGraphic() {
  return (
    <svg
      viewBox="0 0 360 280"
      className="h-auto w-full max-w-[340px] select-none"
      fill="none"
      aria-hidden="true"
    >
      {/* Top-left semi-circles */}
      <path d="M42 18A46 46 0 0 1 42 110Z" fill="#C084FC" />
      <path d="M98 18A46 46 0 0 1 98 110Z" fill="#34B87E" />

      {/* Cobalt circle + quarter arc */}
      <circle cx="222" cy="70" r="42" fill="#3B82F6" />
      <path d="M268 112A42 42 0 0 1 310 70H268V112Z" fill="#FBBF24" />

      {/* Dashed connector curve */}
      <path
        d="M152 136 C195 136, 175 186, 224 186"
        stroke="#141414"
        strokeWidth="3"
        strokeDasharray="7 6"
        strokeLinecap="round"
      />
      <circle cx="152" cy="136" r="6" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="2.5" />

      {/* Coral vertical pill with bold arrow */}
      <rect x="44" y="124" width="66" height="136" rx="33" fill="#FF6A3D" />
      <path d="M77 230V156" stroke="#141414" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M62 171L77 154L92 171"
        stroke="#141414"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="77" cy="230" r="9" fill="#FFFFFF" stroke="#141414" strokeWidth="5" />

      {/* Floating UI mini-card (bar chart) */}
      <g filter="url(#cardShadow)">
        <rect x="190" y="138" width="144" height="92" rx="18" fill="#FFFFFF" />
      </g>
      <circle cx="212" cy="158" r="4" fill="#FF6A3D" />
      <circle cx="226" cy="158" r="4" fill="#FBBF24" />
      <circle cx="240" cy="158" r="4" fill="#34B87E" />
      <rect x="210" y="196" width="12" height="18" rx="6" fill="#141414" />
      <rect x="232" y="182" width="12" height="32" rx="6" fill="#34B87E" />
      <rect x="254" y="190" width="12" height="24" rx="6" fill="#3B82F6" />
      <rect x="276" y="172" width="12" height="42" rx="6" fill="#A855F7" />
      <rect x="298" y="186" width="12" height="28" rx="6" fill="#FF6A3D" />

      {/* Bottom triangles */}
      <path d="M132 258L192 206V258H132Z" fill="#FF6A3D" />
      <path d="M274 258L334 258V206L274 258Z" fill="#34B87E" />

      {/* 4-point sparkles */}
      <path d="M168 38L172 48L182 52L172 56L168 66L164 56L154 52L164 48L168 38Z" fill="#34B87E" />
      <path d="M326 42L329 49L336 52L329 55L326 62L323 55L316 52L323 49L326 42Z" fill="#A855F7" />

      <defs>
        <filter id="cardShadow" x="176" y="128" width="172" height="120" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#141414" floodOpacity="0.1" />
        </filter>
      </defs>
    </svg>
  );
}

export function EstimatorApp() {
  const [form, setForm] = useState<WorkloadInput>({
    name: DEFAULT_WORKLOAD.name,
    users: DEFAULT_WORKLOAD.users,
    storageGb: DEFAULT_WORKLOAD.storageGb,
    dataOutGb: DEFAULT_WORKLOAD.dataOutGb,
    needsOsControl: DEFAULT_WORKLOAD.needsOsControl,
    dataMustStayOnCampus: DEFAULT_WORKLOAD.dataMustStayOnCampus,
    trafficCurve: [...DEFAULT_WORKLOAD.trafficCurve],
  });

  // AI auto-fill state
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiInfo, setAiInfo] = useState<string | null>(null);

  // Save scenario state
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedScenario, setSavedScenario] = useState<{ id: string; name: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const validation = useMemo(() => workloadInputSchema.safeParse(form), [form]);
  const estimate = useMemo(() => {
    if (!validation.success) return estimateWorkload({ ...DEFAULT_WORKLOAD });
    return estimateWorkload(validation.data);
  }, [validation]);

  function applyTemplate(templateId: string) {
    const tpl = WORKLOAD_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setForm({
      name: tpl.name,
      users: tpl.users,
      storageGb: tpl.storageGb,
      dataOutGb: tpl.dataOutGb,
      needsOsControl: tpl.needsOsControl,
      dataMustStayOnCampus: tpl.dataMustStayOnCampus,
      trafficCurve: [...tpl.trafficCurve],
    });
    setSavedScenario(null);
    setSaveError(null);
  }

  function updateHourTraffic(index: number, raw: string) {
    const num = Math.max(0, Number(raw) || 0);
    setForm((prev) => {
      const next = [...prev.trafficCurve];
      next[index] = num;
      return { ...prev, trafficCurve: next };
    });
    setSavedScenario(null);
  }

  async function handleAiAutoFill() {
    setAiError(null);
    setAiInfo(null);
    if (aiPrompt.trim().length < 8) {
      setAiError("Please describe your workload in at least a short sentence.");
      return;
    }

    setAiLoading(true);
    try {
      const res = await fetch("/api/ai-parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: aiPrompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || "Could not parse workload description.");
        return;
      }
      setForm(data.workload);
      setSavedScenario(null);
      setAiInfo(
        data.source === "groq"
          ? `Auto-filled via Groq AI (${data.model}).`
          : data.source === "huggingface"
          ? `Auto-filled via Hugging Face (${data.model}).`
          : `Auto-filled via smart parser (${data.note || "no API key set"}).`
      );
    } catch {
      setAiError("Network error while contacting AI auto-fill endpoint.");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSaveScenario() {
    setSaveError(null);
    setSavedScenario(null);

    if (!validation.success) {
      setSaveError("Please fix the form validation errors before saving.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Could not save scenario.");
        return;
      }
      setSavedScenario({ id: data.id, name: data.name });
    } catch {
      setSaveError("Network error while saving scenario.");
    } finally {
      setSaving(false);
    }
  }

  function handleCopyShareUrl() {
    if (!savedScenario) return;
    const url = `${window.location.origin}/scenario/${savedScenario.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  const maxTraffic = Math.max(1, ...form.trafficCurve);

  return (
    <div className="space-y-8">
      {/* Geometric Hero Section (DSM / Nunito / Rotation inspired) */}
      <section className="card relative overflow-hidden p-6 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#34B87E]">
              <span>Introducing ABES Cloud Advisor</span>
              <span className="font-mono text-neutral-400">{"{ problem 2 }"}</span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-[#141414] sm:text-5xl lg:text-6xl">
              Plan smarter,
              <br />
              scale{" "}
              <span className="relative inline-block">
                <span className="relative z-10">faster</span>
                <span className="absolute bottom-1 left-0 right-0 z-0 h-3 rounded-full bg-[#34B87E]/35" />
              </span>
              <span className="text-[#FF6A3D]">.</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
              Pick the right service &amp; deployment model, compare 30-day{" "}
              <span className="font-semibold text-[#141414]">ABES Cloud</span> costs, and simulate 24-hour elastic scaling with every SLA breach hour highlighted.
            </p>

            {/* Pill AI Auto-Fill Bar (inspired by Image #2's Find resources pill) */}
            <div className="max-w-xl">
              <div className="flex items-center rounded-full border border-black/10 bg-white p-1.5 pl-4 shadow-soft focus-within:border-[#141414]/40 focus-within:ring-2 focus-within:ring-[#3B82F6]/20">
                <Sparkles className="mr-2.5 h-4 w-4 shrink-0 text-[#A855F7]" />
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAiAutoFill()}
                  placeholder='Describe workload… e.g. "ERP for 1500 students on campus"'
                  className="w-full bg-transparent text-sm text-[#141414] placeholder:text-neutral-400 focus:outline-none"
                />
                <button
                  onClick={handleAiAutoFill}
                  disabled={aiLoading}
                  title="Auto-fill form using AI"
                  className="ml-2 flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#3B82F6] px-4 text-xs font-bold text-white transition hover:bg-[#2563EB] disabled:opacity-60"
                >
                  {aiLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <span>Auto-fill</span>
                    </>
                  )}
                </button>
              </div>
              {aiError && <p className="mt-2 pl-4 text-xs font-semibold text-[#FF6A3D]">{aiError}</p>}
              {aiInfo && <p className="mt-2 pl-4 text-xs font-semibold text-[#3B82F6]">{aiInfo}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleSaveScenario}
                disabled={saving || !validation.success}
                className="btn-ink"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <BookmarkPlus className="h-4 w-4" />
                )}
                {saving ? "Saving..." : "Save & Share Scenario"}
              </button>
              <Link href="/how-we-decide" className="btn-outline-pill">
                How we decide
              </Link>
            </div>
          </div>

          <div className="hidden justify-end lg:col-span-5 lg:flex">
            <HeroGeometricGraphic />
          </div>
        </div>
      </section>

      {/* Save Feedback Banners */}
      {saveError && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#FBBF24]/50 bg-[#FBBF24]/15 px-5 py-3.5 text-sm font-medium text-[#141414]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
          <div>{saveError}</div>
        </div>
      )}

      {savedScenario && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#34B87E]/40 bg-[#34B87E]/15 px-5 py-3.5 text-sm text-[#141414]">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#34B87E] text-white">
              <Check className="h-3.5 w-3.5" />
            </span>
            <span>
              Saved <strong>{savedScenario.name}</strong> ·{" "}
              <Link
                href={`/scenario/${savedScenario.id}`}
                className="font-mono font-bold underline hover:text-[#34B87E]"
              >
                /scenario/{savedScenario.id}
              </Link>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleCopyShareUrl} className="btn-outline-pill py-1.5 text-xs">
              {copiedLink ? "Copied!" : "Copy URL"}
            </button>
            <Link
              href={`/scenario/${savedScenario.id}`}
              className="btn-ink py-1.5 text-xs"
            >
              Open <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}

      {/* Template Strip (3/4 column style with geometric icons like Image #2) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WORKLOAD_TEMPLATES.map((tpl, idx) => {
          const selected = form.name === tpl.name;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl.id)}
              className={`group rounded-2xl border p-4 text-left transition ${
                selected
                  ? "border-[#141414] bg-white shadow-float ring-1 ring-[#141414]"
                  : "border-black/10 bg-white/80 hover:border-black/30 hover:bg-white hover:shadow-soft"
              }`}
            >
              <div className="flex items-start justify-between">
                <TemplateGeoIcon index={idx} />
                {selected && (
                  <span className="rounded-full bg-[#141414] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    Active
                  </span>
                )}
              </div>
              <div className="mt-3 text-sm font-extrabold text-[#141414]">{tpl.name}</div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-500">
                {tpl.tagline}
              </p>
            </button>
          );
        })}
      </section>

      {/* Main Split Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left: Workload Controls */}
        <aside className="xl:col-span-4">
          <div className="card p-6 space-y-5">
            <div className="flex items-center justify-between border-b-2 border-[#141414] pb-3">
              <h2 className="text-lg font-extrabold tracking-tight text-[#141414]">
                Workload Specs
              </h2>
              <span className="font-mono text-xs font-bold text-[#FF6A3D]">01</span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label-text" htmlFor="name">Scenario Name</label>
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, name: e.target.value }));
                    setSavedScenario(null);
                  }}
                  className="input-field"
                  placeholder="My ABES Startup App"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text" htmlFor="users">Users</label>
                  <input
                    id="users"
                    type="number"
                    min={1}
                    value={form.users}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, users: Math.max(1, Number(e.target.value) || 0) }))
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="storageGb">Storage (GB)</label>
                  <input
                    id="storageGb"
                    type="number"
                    min={0}
                    value={form.storageGb}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, storageGb: Math.max(0, Number(e.target.value) || 0) }))
                    }
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-text" htmlFor="dataOutGb">
                  Data Transfer Out (GB / month)
                </label>
                <input
                  id="dataOutGb"
                  type="number"
                  min={0}
                  value={form.dataOutGb}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dataOutGb: Math.max(0, Number(e.target.value) || 0) }))
                  }
                  className="input-field"
                />
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-black/10 bg-[#FAF9F7] px-4 py-3 transition hover:border-black/30">
                  <span>
                    <span className="block text-sm font-bold text-[#141414]">
                      OS-level control
                    </span>
                    <span className="block text-[11px] text-neutral-500">
                      Root, custom kernel, packages
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={form.needsOsControl}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, needsOsControl: e.target.checked }))
                    }
                    className="h-5 w-5 rounded-md border-black/30 accent-[#141414]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-black/10 bg-[#FAF9F7] px-4 py-3 transition hover:border-black/30">
                  <span>
                    <span className="block text-sm font-bold text-[#141414]">
                      Data stays on campus
                    </span>
                    <span className="block text-[11px] text-neutral-500">
                      Private / Hybrid residency rule
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={form.dataMustStayOnCampus}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, dataMustStayOnCampus: e.target.checked }))
                    }
                    className="h-5 w-5 rounded-md border-black/30 accent-[#34B87E]"
                  />
                </label>
              </div>
            </div>

            {/* 24-Hour Curve */}
            <div className="border-t border-black/10 pt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#141414]">
                  24-Hour Traffic Curve
                </h3>
                <span className="rounded-full bg-[#3B82F6]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#3B82F6]">
                  Peak {maxTraffic} req/s
                </span>
              </div>

              {/* Playful multicolor spark bars */}
              <div className="mt-3 flex h-14 items-end gap-[3px] rounded-2xl bg-[#FAF9F7] p-2">
                {form.trafficCurve.map((val, idx) => {
                  const pct = Math.max(6, Math.round((val / maxTraffic) * 100));
                  const barColor =
                    pct >= 80
                      ? "#FF6A3D"
                      : pct >= 55
                      ? "#FBBF24"
                      : pct >= 30
                      ? "#3B82F6"
                      : "#34B87E";
                  return (
                    <div
                      key={idx}
                      title={`${String(idx).padStart(2, "0")}:00 → ${val} req/s`}
                      className="flex-1 rounded-full transition-all"
                      style={{ height: `${pct}%`, backgroundColor: barColor }}
                    />
                  );
                })}
              </div>

              <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-6 xl:grid-cols-4">
                {form.trafficCurve.map((val, idx) => (
                  <label key={idx} className="block">
                    <span className="block font-mono text-[10px] font-medium text-neutral-400">
                      {String(idx).padStart(2, "0")}h
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={val}
                      onChange={(e) => updateHourTraffic(idx, e.target.value)}
                      className="w-full rounded-lg border border-black/15 bg-white px-1.5 py-1 text-xs font-medium text-[#141414] focus:border-[#141414] focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Right: Results */}
        <div className="xl:col-span-8">
          <ResultsDashboard estimate={estimate} />
        </div>
      </div>
    </div>
  );
}

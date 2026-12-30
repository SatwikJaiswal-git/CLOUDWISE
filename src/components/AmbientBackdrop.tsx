export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Large softly drifting gradient orbs (GPU-composited transform only) */}
      <div className="ambient-orb orb-coral" />
      <div className="ambient-orb orb-violet" />
      <div className="ambient-orb orb-mint" />
      <div className="ambient-orb orb-cobalt" />

      {/* Subtle floating geometric shapes matching the DSM / Rotation theme */}
      <div className="ambient-shape shape-ring" />
      <div className="ambient-shape shape-pill" />
      <div className="ambient-shape shape-dot" />
    </div>
  );
}

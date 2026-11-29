export default function Background() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1100px 700px at 15% -10%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 60%), radial-gradient(900px 600px at 100% 0%, color-mix(in srgb, var(--accent-soft) 14%, transparent), transparent 55%), linear-gradient(180deg, var(--bg), var(--bg-soft))',
        }}
      />
      <svg className="absolute inset-0 h-full w-full opacity-[0.035]">
        <filter id="paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#paper-grain)" />
      </svg>
    </div>
  )
}

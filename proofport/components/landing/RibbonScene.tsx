export function RibbonScene() {
  return (
    <section className="ribbon-scene" id="ribbonScene">
      <div className="ribbon-tag reveal">— flow of proof</div>
      <svg
        id="ribbonSvg"
        className="ribbon-svg"
        viewBox="0 0 1280 280"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id="rg1" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="oklch(0.55 0.16 158 / 0)" />
            <stop offset="20%" stopColor="oklch(0.78 0.16 155 / 0.7)" />
            <stop offset="80%" stopColor="oklch(0.78 0.16 155 / 0.7)" />
            <stop offset="100%" stopColor="oklch(0.55 0.16 158 / 0)" />
          </linearGradient>
          <linearGradient id="rg2" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="oklch(0.55 0.16 158 / 0)" />
            <stop offset="50%" stopColor="oklch(0.92 0.13 155 / 0.5)" />
            <stop offset="100%" stopColor="oklch(0.55 0.16 158 / 0)" />
          </linearGradient>
        </defs>
        <path
          d="M 0 180 C 200 60, 400 260, 640 140 S 1080 40, 1280 160"
          stroke="url(#rg1)"
          strokeWidth="1.6"
          filter="drop-shadow(0 0 8px oklch(0.78 0.18 155 / 0.6))"
        />
        <path d="M 0 200 C 220 100, 420 280, 660 160 S 1100 80, 1280 180" stroke="url(#rg2)" strokeWidth="1" />
        <path d="M 0 160 C 240 40, 440 240, 680 120 S 1120 20, 1280 140" stroke="url(#rg2)" strokeWidth="1" opacity="0.5" />
      </svg>
      <div className="ribbon-line reveal d1">Every step, signed. Every signature, on-chain.</div>
    </section>
  );
}

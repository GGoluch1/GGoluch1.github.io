// The access screen that plays while the camera flies into a territory:
// counter-rotating glyph rings, the three-bladed emblem, and corner gauges.

const RINGS = [70, 92, 114, 136, 158, 180, 202, 224, 246, 268];
const DASHES = ["10 6", "3 5 14 5", "18 8", "2 4", "8 4 2 4"];
const BLADE = "24,-34 150,-92 150,-30 24,28";
const STRIPES = [1, 2, 3].map((k) => `M24 ${-34 + 15.5 * k}L150 ${-92 + 15.5 * k}`).join("");
const CORNERS = ["top-4 left-4", "top-4 right-4", "bottom-4 left-4", "bottom-4 right-4"];

export default function Splash({ label }) {
  return (
    <div
      aria-hidden="true"
      className="magi-splash pointer-events-none fixed inset-0 z-50 grid place-items-center bg-void"
    >
      {CORNERS.map((at, i) => (
        <div key={at} className={`absolute ${at} h-12 w-[28vw] max-w-72 rounded-sm border-2 border-magi p-1.5`}>
          <div
            className="magi-fill h-full origin-left bg-linear-to-r from-nerv/80 to-nerv/20"
            style={{ animationDelay: `${i * 120}ms` }}
          />
        </div>
      ))}
      <svg viewBox="-300 -300 600 600" className="size-[min(86vw,86vh)]">
        <g className="fill-none stroke-lime">
          {RINGS.map((r, i) => (
            <circle
              key={r}
              r={r}
              strokeWidth={i % 3 === 0 ? 2 : 6}
              strokeDasharray={DASHES[i % DASHES.length]}
              className="magi-spin"
              style={{ animationDuration: `${6 + i * 1.5}s`, animationDirection: i % 2 ? "reverse" : "normal" }}
            />
          ))}
          <path d="M0-290V-60M0 60V290M-290 0H-60M60 0H290" strokeWidth="2" className="stroke-lime/60" />
        </g>
        <g className="magi-spin" style={{ animationDuration: "5s", animationDirection: "reverse" }}>
          {[0, 120, 240].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <polygon points={BLADE} className="fill-nerv/25 stroke-magi" strokeWidth="4" strokeLinejoin="round" />
              <path d={STRIPES} className="stroke-magi" strokeWidth="3" />
            </g>
          ))}
          <polygon points="0,-20 17,10 -17,10" className="fill-magi" />
        </g>
      </svg>
      <p className="absolute bottom-[14%] font-cond text-sm tracking-[0.5em] text-magi glow">{label}</p>
    </div>
  );
}

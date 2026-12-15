// The MAGI system screen: three computers around the MAGI core, drawn as one
// SVG in hub coordinates (640 × 420). Each unit is a focusable button.

const SHAPES = {
  balthasar: { points: "225,20 415,20 415,150 380,200 260,200 225,150", x: 320, stamp: 84, role: 132, name: 166 },
  casper: { points: "20,180 65,135 200,135 250,205 250,395 20,395", x: 135, stamp: 238, role: 300, name: 336 },
  melchior: { points: "620,180 575,135 440,135 390,205 390,395 620,395", x: 505, stamp: 238, role: 300, name: 336 },
};
// Bus bars from the core out to each unit and down to the floor.
const BUS = ["M320 200V240", "M280 256H250", "M360 256H390", "M320 272V395", "M250 395H390"];
const READOUT = [
  ["CODE", "001"],
  ["FILE", "G_GOLUCH"],
  ["EXTENTION", "4096"],
  ["EX_MODE", "DRIVE"],
  ["PRIORITY", "+++"],
];

export default function MagiHub({ units, roles, open, onOpen, unitRefs }) {
  return (
    <svg viewBox="0 0 640 420" role="group" aria-label="MAGI system" className="size-full overflow-visible font-cond">
      <defs>
        <clipPath id="magi-units">
          {units.map((u) => (
            <polygon key={u.id} points={SHAPES[u.id].points} />
          ))}
        </clipPath>
        <linearGradient id="magi-sweep-fill" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g aria-hidden="true">
        <rect x="8" y="8" width="204" height="120" className="fill-none stroke-magi/60" />
        <text x="16" y="40" className="fill-magi font-title text-[28px] font-black">
          人格移植
        </text>
        {READOUT.map(([k, v], i) => (
          <g key={k} className="fill-magi text-[13px] tracking-wider">
            <text x="16" y={62 + i * 15}>
              {k}
            </text>
            <text x="100" y={62 + i * 15} className={k === "PRIORITY" ? "animate-blink" : undefined}>
              : {v}
            </text>
          </g>
        ))}

        <rect x="428" y="10" width="202" height="60" className="fill-none stroke-lime" strokeWidth="2" />
        <rect x="433" y="15" width="192" height="50" className="fill-none stroke-lime/50" />
        <text
          x="529"
          y="52"
          textAnchor="middle"
          className="fill-magi font-title text-[30px] font-black tracking-widest"
        >
          審議開始
        </text>
        <rect x="486" y="80" width="144" height="30" className="fill-none stroke-lime" strokeWidth="2" />
        <text
          x="558"
          y="101"
          textAnchor="middle"
          className={`fill-lime font-title text-[17px] font-bold ${open ? "" : "animate-blink"}`}
        >
          {open ? "決議承認" : "回答待機中"}
        </text>

        <g className="fill-none stroke-magi" strokeWidth="6">
          {BUS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g className="magi-flow fill-none stroke-yellow" strokeWidth="2" strokeDasharray="4 32">
          {BUS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <rect x="280" y="240" width="80" height="32" className="fill-void stroke-magi" strokeWidth="2" />
        <text
          x="320"
          y="263"
          textAnchor="middle"
          className={`font-title text-[19px] font-black tracking-[0.2em] transition-colors ${open ? "fill-sync" : "fill-magi"}`}
        >
          MAGI
        </text>
      </g>

      {units.map((u) => {
        const g = SHAPES[u.id];
        const on = open === u.id;
        return (
          <g
            key={u.id}
            ref={(el) => (unitRefs.current[u.id] = el)}
            role="button"
            tabIndex={0}
            aria-label={`${u.name} ${u.number}: ${roles[u.id]}`}
            aria-expanded={on}
            className="magi-unit cursor-pointer outline-none"
            onClick={() => onOpen(u.id)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              onOpen(u.id);
            }}
          >
            <polygon points={g.points} className="magi-face" style={{ animationDelay: `${u.number * -2.3}s` }} />
            {on && (
              <text
                x={g.x}
                y={g.stamp}
                textAnchor="middle"
                className="origin-center animate-stamp fill-void font-title text-[44px] font-black [transform-box:fill-box]"
              >
                承認
              </text>
            )}
            <text
              x={g.x}
              y={g.role}
              textAnchor="middle"
              className="fill-void/70 text-[12px] font-semibold tracking-[0.3em]"
            >
              {roles[u.id]}
            </text>
            <text x={g.x} y={g.name} textAnchor="middle" className="fill-void text-[26px] font-bold tracking-wide">
              {u.name}·{u.number}
            </text>
          </g>
        );
      })}

      <g clipPath="url(#magi-units)" className="pointer-events-none" aria-hidden="true">
        <rect className="magi-sweep" x="0" y="0" width="140" height="420" fill="url(#magi-sweep-fill)" />
      </g>
    </svg>
  );
}

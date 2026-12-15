import { useEffect, useRef, useState } from "react";
import Globe from "./Globe";
import { studentProjects } from "../data/melchior";
import { conjugate, rotate } from "../lib/quat";

// MELCHIOR·1, the student: the star-chart globe, with each project as a node.
// Everything around the globe is instrumentation, after the MAGI's chart screen.

const pad = (n) => String(n).padStart(2, "0");
// Degrees as the readouts print them: 12:34- (degrees:minutes, sign last).
const dms = (deg) => {
  const a = Math.abs(deg);
  return `${pad(Math.floor(a))}:${pad(Math.floor((a % 1) * 60))}${deg < 0 ? "-" : "+"}`;
};

// Area charts that scroll forever: integer frequencies make each ridge tile.
const W = 260;
function ridge(seed, h) {
  const pts = [];
  for (let x = 0; x <= W; x += 4) {
    let y = 0;
    for (let k = 1; k <= 4; k++) y += Math.sin((x / W) * Math.PI * 2 * (k * 2 + seed) + seed * k) / k;
    pts.push(`${x},${(h * 0.55 - y * h * 0.22).toFixed(1)}`);
  }
  return `M0,${h} L${pts.join(" L")} L${W},${h} Z`;
}
const CHARTS = [
  { h: 40, d: ridge(1, 40), fill: "fill-nerv", speed: "9s" },
  { h: 30, d: ridge(2, 30), fill: "fill-pink", speed: "13s" },
  { h: 34, d: ridge(3, 34), fill: "fill-[#8a4fd6]", speed: "7s" },
];

const polar = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];
const rad = (d) => (d * Math.PI) / 180;
// The radiation trefoil: three 60° blades around a dot.
function trefoil(cx, cy, r) {
  return [-90, 30, 150]
    .map((a) => {
      const [x1, y1] = polar(cx, cy, r * 0.3, a - 30);
      const [x2, y2] = polar(cx, cy, r, a - 30);
      const [x3, y3] = polar(cx, cy, r, a + 30);
      const [x4, y4] = polar(cx, cy, r * 0.3, a + 30);
      return `M${x1} ${y1} L${x2} ${y2} A${r} ${r} 0 0 1 ${x3} ${y3} L${x4} ${y4} A${r * 0.3} ${r * 0.3} 0 0 0 ${x1} ${y1}Z`;
    })
    .join("");
}
const TICKS = Array.from({ length: 61 }, (_, i) => i);

export default function Melchior({ active, onBack, backRef }) {
  const [selected, setSelected] = useState(null);
  const [hover, setHover] = useState(null);
  const read = useRef([]);
  const marker = useRef(null);
  const node = studentProjects.find((n) => n.id === selected);
  const focus = studentProjects.find((n) => n.id === (hover ?? selected));

  // Escape closes the open file first; the capture phase runs before the
  // app's own Escape, which would leave Melchior altogether.
  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setSelected(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [selected]);

  // Called every frame by the globe. Writes to the DOM directly, no re-render.
  const onFrame = (q, now) => {
    const [x, y, z] = rotate(conjugate(q), [0, 0, 1]); // the point facing the viewer
    const lat = (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI;
    const lon = (Math.atan2(x, z) * 180) / Math.PI;
    const [a, b, c] = read.current;
    a.textContent = dms(lat);
    b.textContent = dms(lon);
    c.textContent = `${pad(Math.floor(now / 1000) % 60)}:${pad(Math.floor(now / 10) % 100)}-`;
    marker.current.style.left = `${((lon + 180) / 360) * 100}%`;
  };

  return (
    <div className="relative size-full overflow-hidden bg-void">
      <Globe
        nodes={studentProjects}
        active={active}
        selected={selected}
        onSelect={setSelected}
        onHover={setHover}
        onFrame={onFrame}
        className="absolute inset-0"
      />

      {/* Instrumentation. Never takes the pointer, so dragging works anywhere. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 font-cond">
        <svg viewBox="0 0 220 110" className="absolute top-32 left-4 hidden w-56 md:block">
          <polygon points="0,30 150,0 180,40 120,70 0,62" className="fill-magenta" />
          <polygon points="30,48 200,38 210,70 40,78" className="magi-drift fill-yellow" />
          <rect x="58" y="54" width="44" height="18" className="fill-[#d8a37a]" />
          <path d="M62 72v-8h6v-6h8v4h6v-8h6v10h6v8z" className="fill-[#8a3a50]" />
          <text x="4" y="22" className="fill-yellow text-[26px] font-bold">
            F-64
          </text>
          <text x="64" y="12" className="fill-yellow text-[11px]">
            ±Λ
          </text>
          <text x="4" y="98" className="fill-magi text-[11px] tracking-widest">
            X0330-71 // MELCHIOR·1
          </text>
        </svg>

        <svg viewBox="0 0 200 240" className="absolute top-[44%] left-4 hidden w-48 lg:block">
          <path d="M10 10h90l22 30h-40l-10 40H10z" className="magi-drift fill-yellow" />
          <rect x="24" y="22" width="30" height="10" className="fill-magenta" />
          <ellipse cx="62" cy="128" rx="56" ry="30" className="fill-pink" />
          <ellipse cx="62" cy="128" rx="22" ry="10" className="fill-void" />
          <text x="124" y="118" className="fill-yellow text-[13px] font-semibold">
            Cf-98·P
          </text>
          <ellipse cx="46" cy="196" rx="30" ry="12" className="fill-magenta" />
          <ellipse cx="46" cy="196" rx="12" ry="5" className="magi-blink-slow fill-yellow" />
          <text x="84" y="200" className="fill-yellow text-[12px]">
            Hf-72:178.6
          </text>
          <text x="10" y="234" className="fill-paper/70 text-[11px] tracking-wider">
            Nz≧1.610
          </text>
        </svg>

        <div className="absolute top-4 right-4 text-right leading-none text-yellow">
          {["LAT", "LON", "T+"].map((label, i) => (
            <p key={label} className="flex items-baseline justify-end gap-2">
              <span className="text-[10px] tracking-widest text-magi">{label}</span>
              <span ref={(el) => (read.current[i] = el)} className="font-mono text-3xl glow md:text-5xl">
                00:00+
              </span>
            </p>
          ))}
        </div>

        <div className="absolute top-52 right-4 hidden w-64 space-y-1 lg:block">
          {CHARTS.map((c) => (
            <svg key={c.d} viewBox={`0 0 ${W} ${c.h}`} className="block w-full overflow-hidden">
              <g className="magi-scroll-x" style={{ animationDuration: c.speed }}>
                <path d={c.d} className={c.fill} />
                <path d={c.d} className={c.fill} transform={`translate(${W})`} />
              </g>
            </svg>
          ))}
          <p className="text-right text-[10px] tracking-widest text-magi">SPECTRAL DENSITY // CH 1-3</p>
        </div>

        <div className="absolute right-8 bottom-[30%] hidden text-center lg:block">
          <p className="text-lg font-bold tracking-wider text-yellow">
            {focus ? focus.element.toUpperCase() : "STANDBY"}
            <sup className="ml-0.5 text-[10px]">{focus?.number ?? "---"}</sup>
          </p>
          <svg viewBox="0 0 160 70" className="w-40">
            <ellipse cx="80" cy="35" rx="78" ry="33" className="fill-magenta" />
            <ellipse cx="80" cy="35" rx="58" ry="22" className="fill-pink" />
            <g className="fill-yellow">
              <path d={trefoil(52, 35, 14)} />
              <path d={trefoil(80, 35, 14)} className="magi-blink-slow" />
              <path d={trefoil(108, 35, 14)} />
            </g>
          </svg>
        </div>

        <div className="absolute bottom-12 left-4 hidden w-[38%] md:block">
          <svg viewBox="0 0 600 30" preserveAspectRatio="none" className="h-7 w-full">
            <rect x="0" y="0" width="600" height="30" className="fill-yellow/10" />
            {TICKS.map((i) => (
              <line key={i} x1={i * 10} x2={i * 10} y1="0" y2={i % 5 ? 8 : 16} className="stroke-yellow" />
            ))}
          </svg>
          <span
            ref={marker}
            className="absolute top-0 -ml-1.5 border-x-[6px] border-t-[8px] border-x-transparent border-t-magenta"
          />
          <p className="mt-1 text-[10px] tracking-widest text-magi">-180 // LONGITUDE // +180</p>
        </div>

        <svg viewBox="0 0 260 130" className="absolute right-6 bottom-12 hidden w-64 lg:block">
          {[
            [40, "Np-93"],
            [130, "Pu-94"],
            [215, "Am-95"],
          ].map(([x, label], i) => (
            <g key={label}>
              <line x1={x} x2={x} y1="0" y2="92" className="stroke-paper/70" />
              <ellipse cx={x} cy="100" rx="34" ry="14" className="fill-none stroke-pink" strokeWidth="9" />
              <ellipse
                cx={x}
                cy="100"
                rx="34"
                ry="14"
                className="magi-dash fill-none stroke-magenta"
                strokeWidth="9"
                strokeDasharray="20 120"
                style={{ animationDelay: `${i * -0.7}s` }}
              />
              <text x={x + 4} y="20" className="fill-yellow text-[12px] font-semibold">
                {label}
              </text>
            </g>
          ))}
        </svg>

        <p className="absolute bottom-12 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.3em] whitespace-nowrap text-magi/80 md:bottom-4">
          DRAG TO ROTATE // SELECT A NODE
        </p>
      </div>

      <button
        ref={backRef}
        type="button"
        onClick={onBack}
        className="absolute top-16 left-4 cursor-pointer border border-magi/70 bg-void/80 px-3 py-2 font-cond text-xs tracking-widest text-magi transition-colors hover:bg-magi hover:text-void focus-visible:bg-magi focus-visible:text-void focus-visible:outline-none"
      >
        ◂ MAGI [ESC]
      </button>

      {node && (
        <aside
          key={node.id}
          aria-label={`${node.element} ${node.number}: ${node.title}`}
          className="magi-wipe absolute inset-x-3 bottom-3 max-h-[55%] overflow-y-auto border-2 border-magi bg-void/95 font-cond md:inset-x-auto md:top-40 md:right-4 md:bottom-auto md:max-h-[calc(100%-12rem)] md:w-[340px]"
        >
          <header className="flex items-end justify-between gap-3 bg-magenta px-4 py-2">
            <p className="text-4xl leading-none font-bold text-yellow">
              {node.symbol}
              <span className="text-xl">-{node.number}</span>
            </p>
            <p className="text-right text-[11px] tracking-widest text-paper">
              {node.element.toUpperCase()}
              <br />
              NODE {pad(studentProjects.indexOf(node) + 1)}/{pad(studentProjects.length)}
            </p>
          </header>
          <div className="p-4">
            <h2 className="text-2xl font-bold tracking-wide text-paper">{node.title}</h2>
            <p className="mt-1 text-xs tracking-widest text-magi">
              {node.year} // {node.status}
            </p>
            <p className="mt-3 font-mono text-sm leading-relaxed text-paper/80">{node.blurb}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {node.tags.map((t) => (
                <li key={t} className="border border-yellow/60 px-1.5 text-xs tracking-wider text-yellow">
                  {t}
                </li>
              ))}
            </ul>
            {node.links.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm">
                {node.links.map((l) => (
                  <li key={l.url}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan underline-offset-2 hover:underline"
                    >
                      › {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mt-4 cursor-pointer border border-magi/70 px-3 py-1.5 text-xs tracking-widest text-magi transition-colors hover:bg-magi hover:text-void focus-visible:bg-magi focus-visible:text-void focus-visible:outline-none"
            >
              CLOSE FILE [ESC]
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

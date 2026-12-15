import { useEffect, useRef, useState } from "react";
import Ladder from "./components/Ladder";
import MagiHub from "./components/MagiHub";
import Melchior from "./components/Melchior";
import PowerClock from "./components/PowerClock";
import Splash from "./components/Splash";
import { profile } from "./data/profile";

// The MAGI hub, laid out at a fixed size (px) and scaled to fit the screen.
const CLUSTER = { w: 640, h: 420 };

// Each computer opens a territory in its own direction. `center` is where its
// branch line leaves the unit, in hub coordinates; `dir` is where the
// territory sits, in screen widths/heights from the centre, so the camera pans
// a full screen to reach it.
const UNITS = [
  { id: "balthasar", name: "BALTHASAR", number: 2, center: [320, 110], dir: [0, -1] },
  { id: "casper", name: "CASPER", number: 3, center: [135, 265], dir: [-1, 0.75] },
  { id: "melchior", name: "MELCHIOR", number: 1, center: [505, 265], dir: [1, 0.75] },
];
const ROLES = Object.fromEntries(UNITS.map((u) => [u.id, profile.magi[u.id].role]));

const EASE = "cubic-bezier(0.7, 0, 0.2, 1)";

// Build-time prerender has no window; any size works there.
const viewport = () => (typeof window === "undefined" ? { w: 1280, h: 800 } : { w: innerWidth, h: innerHeight });

export default function App() {
  const [view, setView] = useState(viewport);
  const [open, setOpen] = useState(null); // a unit id, or null at the hub
  const [splash, setSplash] = useState(null);
  const units = useRef({});
  const returns = useRef({});
  const last = useRef(null);

  useEffect(() => {
    const onResize = () => setView(viewport());
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Keyboard focus follows the camera. preventScroll: the stage is
  // overflow-hidden, and a plain focus() would scroll it out from under the pan.
  useEffect(() => {
    if (open) {
      last.current = open;
      const t = setTimeout(() => returns.current[open]?.focus({ preventScroll: true }), 1100);
      return () => clearTimeout(t);
    }
    if (last.current) units.current[last.current]?.focus({ preventScroll: true });
  }, [open]);

  // The access screen covers the flight, then clears itself.
  useEffect(() => {
    if (!splash) return;
    const t = setTimeout(() => setSplash(null), 1600);
    return () => clearTimeout(t);
  }, [splash]);

  const enter = (id) => {
    setOpen(id);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setSplash(id);
  };

  const scale = Math.min(1, (view.w - 32) / CLUSTER.w, (view.h - 140) / CLUSTER.h);
  const nodeW = Math.min(560, view.w - 32);
  const target = UNITS.find((u) => u.id === open);
  const cam = target ? [-target.dir[0] * view.w, -target.dir[1] * view.h] : [0, 0];
  const splashUnit = UNITS.find((u) => u.id === splash);

  return (
    <main className="fixed inset-0 overflow-hidden select-none">
      {/* The world: everything in it is placed relative to the screen centre, and the camera moves it. */}
      <div
        className="absolute top-1/2 left-1/2"
        style={{
          transform: `translate(${cam[0]}px, ${cam[1]}px)`,
          transition: `transform 1s ${EASE} ${open ? 150 : 100}ms`,
        }}
      >
        <div
          className="absolute hex-grid"
          style={{ left: -2 * view.w, top: -2 * view.h, width: 4 * view.w, height: 4 * view.h }}
        />

        {/* Sequence columns flanking the hub */}
        <Ladder
          className="absolute hidden min-[1200px]:block"
          style={{ left: -view.w / 2 + 16, top: -view.h / 2, height: view.h, width: 190 }}
        />
        <Ladder
          red
          className="absolute hidden min-[1200px]:block"
          style={{ left: view.w / 2 - 206, top: -view.h / 2, height: view.h, width: 190 }}
        />

        {/* Branch lines, drawn from a unit out to its territory. pathLength=1 lets the dash animate without measuring. */}
        <svg className="absolute overflow-visible" width="1" height="1" aria-hidden="true">
          {UNITS.map((u) => {
            const on = open === u.id;
            return (
              <line
                key={u.id}
                x1={(u.center[0] - CLUSTER.w / 2) * scale}
                y1={(u.center[1] - CLUSTER.h / 2) * scale}
                x2={u.dir[0] * view.w}
                y2={u.dir[1] * view.h}
                pathLength="1"
                strokeDasharray="1"
                className="stroke-sync"
                strokeWidth="2"
                style={{
                  strokeDashoffset: on ? 0 : 1,
                  transition: `stroke-dashoffset ${on ? "1s" : "0.7s"} ${EASE} ${on ? 0 : 250}ms`,
                }}
              />
            );
          })}
        </svg>

        <div
          inert={Boolean(open)}
          className="absolute"
          style={{
            width: CLUSTER.w,
            height: CLUSTER.h,
            left: -CLUSTER.w / 2,
            top: -CLUSTER.h / 2,
            transform: `scale(${scale})`,
          }}
        >
          <MagiHub units={UNITS} roles={ROLES} open={open} onOpen={enter} unitRefs={units} />
        </div>

        {/* Territories, one screen away in each unit's direction */}
        {UNITS.map((u) => {
          const on = open === u.id;
          const fade = { opacity: on ? 1 : 0, transition: `opacity ${on ? "0.4s" : "0.2s"} ease ${on ? 900 : 0}ms` };

          if (u.id === "melchior") {
            return (
              <section
                key={u.id}
                inert={!on}
                aria-label={`${u.name}·${u.number}: ${ROLES[u.id]}`}
                className="absolute"
                style={{
                  left: u.dir[0] * view.w - view.w / 2,
                  top: u.dir[1] * view.h - view.h / 2,
                  width: view.w,
                  height: view.h,
                  ...fade,
                }}
              >
                <Melchior active={on} onBack={() => setOpen(null)} backRef={(el) => (returns.current[u.id] = el)} />
              </section>
            );
          }

          const data = profile.magi[u.id];
          return (
            <section
              key={u.id}
              inert={!on}
              aria-label={u.name}
              className="absolute bg-sync p-0.5 clip-panel"
              style={{
                width: nodeW,
                left: u.dir[0] * view.w - nodeW / 2,
                top: u.dir[1] * view.h,
                transform: "translateY(-50%)",
                ...fade,
              }}
            >
              <div className="bg-[#0b1a06] p-6 text-sync clip-panel">
                <p className="text-[10px] tracking-[0.3em] opacity-80">
                  BRANCH 0{u.number} // {data.role}
                </p>
                <h2 className="mt-1 font-title text-3xl font-black tracking-wide glow">{u.name}</h2>
                <ul className="mt-4 space-y-1 text-sm text-paper/80">
                  {data.lines.map((line) => (
                    <li key={line}>› {line}</li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-paper/50">DATA PENDING. FURTHER BRANCHES WILL GROW FROM THIS NODE.</p>
                <button
                  ref={(el) => (returns.current[u.id] = el)}
                  type="button"
                  onClick={() => setOpen(null)}
                  className="mt-6 cursor-pointer border border-sync/60 px-3 py-2 text-xs tracking-widest transition-colors hover:bg-sync hover:text-void focus-visible:bg-sync focus-visible:text-void focus-visible:outline-none"
                >
                  ◂ RETURN TO MAGI [ESC]
                </button>
              </div>
            </section>
          );
        })}
      </div>

      {/* HUD: fixed to the screen, not the world */}
      <header className="pointer-events-none absolute top-4 left-4 text-[11px] tracking-[0.3em]">
        <h1 className="text-paper">
          {profile.firstName} {profile.lastName}
        </h1>
        <p className="mt-1 text-magi/70">COMPUTER ENGINEERING // UF</p>
      </header>
      <PowerClock
        className={`pointer-events-none absolute bottom-6 left-6 hidden scale-75 transition-opacity duration-500 tall:block ${open ? "opacity-0" : ""}`}
      />
      <p
        className="pointer-events-none absolute right-4 bottom-4 text-[11px] tracking-[0.3em] text-magi/70"
        aria-live="polite"
      >
        {target ? `${target.name} // BRANCH OPEN` : "SELECT A UNIT"}
      </p>

      {splashUnit && <Splash key={splashUnit.id} label={`${splashUnit.name}·${splashUnit.number} // ACCESS`} />}
    </main>
  );
}

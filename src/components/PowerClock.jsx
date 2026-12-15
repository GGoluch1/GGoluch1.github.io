import { useEffect, useRef } from "react";

// The internal-battery countdown: five minutes, then it starts over.
const PERIOD = 5 * 60 * 1000;
const pad = (n) => String(n).padStart(2, "0");
const MODES = ["STOP", "SLOW", "NORMAL", "RACING"];

export default function PowerClock({ className = "" }) {
  const digits = useRef(null);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now) => {
      const left = PERIOD - ((now - start) % PERIOD);
      digits.current.textContent = `${Math.floor(left / 60000)}:${pad(Math.floor(left / 1000) % 60)}:${pad(Math.floor(left / 10) % 100)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`origin-bottom-left [transform:perspective(900px)_rotateY(16deg)_rotateZ(-5deg)] ${className}`}
    >
      <div className="bg-linear-to-r from-lime via-yellow to-magi p-1.5">
        <div className="w-[400px] bg-void px-4 py-3 font-cond text-magi">
          <div className="flex items-start gap-3">
            <div className="border border-magi px-1.5 py-1 leading-tight">
              <p className="font-title text-[13px] font-bold">活動限界まで</p>
              <p className="text-[8px] tracking-wider">ACTIVE TIME REMAINING:</p>
              <p className="font-title text-[11px] font-bold">あと</p>
            </div>
            <div className="ml-auto">
              <div className="flex items-center gap-2 border border-magi px-2 py-0.5">
                <span className="font-title text-2xl font-black">内部</span>
                <span className="text-sm tracking-wider">INTERNAL</span>
                <span className="ml-1 h-6 w-8 bg-[repeating-linear-gradient(-60deg,var(--color-nerv)_0_4px,transparent_4px_8px)]" />
              </div>
              <div className="mt-1 border border-magi px-2 py-0.5 text-center leading-tight">
                <p className="font-title text-[11px] font-bold">主電源供給システム</p>
                <p className="text-[8px] tracking-wider">MAIN ENERGY SUPPLY SYSTEM</p>
              </div>
            </div>
          </div>
          <p ref={digits} className="mt-1 -skew-x-6 font-mono text-6xl leading-none text-yellow glow">
            5:00:00
          </p>
          <div className="mt-2 grid grid-cols-4 gap-1.5 text-center text-[11px] tracking-wider">
            {MODES.map((m) => (
              <span key={m} className="border border-magi/70 py-0.5">
                {m}
                {m === "RACING" && <span className="mt-0.5 block h-1.5 animate-blink bg-nerv" />}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

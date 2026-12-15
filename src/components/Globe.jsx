import { useEffect, useRef } from "react";
import { axisAngle, fromLatLon, mul, normalize, rotate, toward } from "../lib/quat";

// The MAGI star-chart globe: an orange wireframe sphere with two counter-
// rotating spheres inside, yellow belts and project nodes. Drawn on a canvas;
// the nodes are real buttons laid over it, moved every frame.

const RGB = { orange: "255,138,31", yellow: "255,214,64", magenta: "232,51,111", cream: "255,240,214" };
const DIST = 4; // camera distance in globe radii, for a slight perspective
const SPIN = 0.00008; // idle spin about the globe's own pole, radians per ms
const TAU = Math.PI * 2;
const rad = (d) => (d * Math.PI) / 180;

const ring = (fn, n) => Array.from({ length: n + 1 }, (_, i) => fn((i / n) * TAU));
const parallels = (lats, n) =>
  lats.map((lat) =>
    ring((t) => [Math.cos(rad(lat)) * Math.sin(t), Math.sin(rad(lat)), Math.cos(rad(lat)) * Math.cos(t)], n),
  );
// Each great circle through the poles draws two meridians.
const meridians = (count, n) =>
  Array.from({ length: count }, (_, i) => {
    const b = (i / count) * Math.PI;
    return ring((t) => [Math.cos(t) * Math.sin(b), Math.sin(t), Math.cos(t) * Math.cos(b)], n);
  });

const OUTER = { lat: parallels([-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75], 72), lon: meridians(12, 72) };
const MIDDLE = { lat: parallels([-60, -30, 0, 30, 60], 48), lon: meridians(6, 48) };
const CORE = { lat: parallels([-45, 0, 45], 32), lon: meridians(4, 32) };
const DOTS = [];
for (let lat = -80; lat <= 80; lat += 10) for (let lon = 0; lon < 360; lon += 10) DOTS.push(fromLatLon(lat, lon));
const BELTS = [-50, -25, 0, 25, 50];

export default function Globe({ nodes, active, selected, onSelect, onHover, onFrame, className = "" }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const pins = useRef({});
  const tags = useRef({});
  const axisTag = useRef(null);
  const frameCb = useRef(null);
  const state = useRef({
    q: normalize(mul(axisAngle([1, 0, 0], 0.3), axisAngle([0, 1, 0], 0.3))),
    vel: [0, 0],
    drag: null,
    target: null,
    selected: null,
  });

  useEffect(() => {
    frameCb.current = onFrame;
  });

  // A selected node turns to face the viewer and the idle spin stops.
  useEffect(() => {
    state.current.selected = selected;
    if (selected) state.current.target = selected;
  }, [selected]);

  useEffect(() => {
    if (!active) return;
    const s = state.current;
    const el = box.current;
    const cv = canvas.current;
    const ctx = cv.getContext("2d");
    const vecs = Object.fromEntries(nodes.map((n) => [n.id, fromLatLon(n.lat, n.lon)]));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let R = 1;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = el.clientWidth;
      h = el.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.max(40, Math.min(w * 0.38, h * 0.36));
      cx = w / 2;
      cy = h / 2;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    const project = ([x, y, z], r = 1) => {
      const k = DIST / (DIST - z * r);
      return [cx + x * r * R * k, cy - y * r * R * k, z];
    };

    // Strokes polylines (body-space points), the far side fainter than the near.
    const stroke = (q, polys, r, rgb, near, far, width, dash = []) => {
      const front = new Path2D();
      const back = new Path2D();
      for (const poly of polys) {
        let prev = project(rotate(q, poly[0]), r);
        for (let i = 1; i < poly.length; i++) {
          const v = project(rotate(q, poly[i]), r);
          const path = prev[2] + v[2] > 0 ? front : back;
          path.moveTo(prev[0], prev[1]);
          path.lineTo(v[0], v[1]);
          prev = v;
        }
      }
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.strokeStyle = `rgba(${rgb},${far})`;
      ctx.stroke(back);
      ctx.strokeStyle = `rgba(${rgb},${near})`;
      ctx.stroke(front);
    };

    const draw = (now) => {
      const q = s.q;
      ctx.clearRect(0, 0, w, h);

      const halo = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.35);
      halo.addColorStop(0, `rgba(${RGB.orange},0.1)`);
      halo.addColorStop(1, `rgba(${RGB.orange},0)`);
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Inner spheres turn on their own axes inside the outer one.
      const qm = normalize(mul(q, axisAngle([0.3, 1, 0.1], now * 0.00025)));
      const qc = normalize(mul(q, axisAngle([1, 0.2, 0], -now * 0.0004)));
      stroke(qc, CORE.lat, 0.3, RGB.yellow, 0.8, 0.2, 1);
      stroke(qc, CORE.lon, 0.3, RGB.yellow, 0.6, 0.15, 1);
      stroke(qm, MIDDLE.lat, 0.62, RGB.orange, 0.7, 0.15, 1);
      stroke(qm, MIDDLE.lon, 0.62, RGB.orange, 0.5, 0.12, 1, [1, 3]);

      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${RGB.yellow},0.75)`;
      for (const k of [4, 9, 14]) ctx.strokeRect(cx - k, cy - k, k * 2, k * 2);

      stroke(q, OUTER.lat, 1, RGB.orange, 0.9, 0.16, 1.2);
      stroke(q, OUTER.lon, 1, RGB.orange, 0.75, 0.12, 1, [2, 3]);
      ctx.fillStyle = `rgba(${RGB.orange},0.8)`;
      for (const p of DOTS) {
        const v = project(rotate(q, p));
        if (v[2] > 0.05) ctx.fillRect(v[0] - 0.75, v[1] - 0.75, 1.5, 1.5);
      }

      // Yellow belt segments sliding round the parallels, alternating direction.
      BELTS.forEach((lat, i) => {
        const a = rad(lat);
        const off = now * 0.0002 * (i % 2 ? 1 : -1);
        const bars = Array.from({ length: 6 }, (_, j) =>
          Array.from({ length: 8 }, (_, k) => {
            const t = off + (j / 6) * TAU + k * 0.06;
            return [Math.cos(a) * Math.sin(t), Math.sin(a), Math.cos(a) * Math.cos(t)];
          }),
        );
        stroke(q, bars, 1.03, RGB.yellow, 0.95, 0.12, 3);
      });

      // The pole axis, labelled at its north tip.
      const pole = rotate(q, [0, 1, 0]);
      const north = project(pole, 1.45);
      const south = project(
        pole.map((v) => -v),
        1.45,
      );
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = `rgba(${RGB.yellow},0.6)`;
      ctx.beginPath();
      ctx.moveTo(south[0], south[1]);
      ctx.lineTo(north[0], north[1]);
      ctx.stroke();
      ctx.setLineDash([]);
      axisTag.current.style.transform = `translate(${north[0]}px, ${north[1]}px)`;

      for (const n of nodes) {
        const v = rotate(q, vecs[n.id]);
        const [x, y] = project(v);
        const front = v[2] > 0;
        const alpha = Math.max(0, Math.min(1, v[2] * 3)); // fade out toward the rim
        let dx = x - cx;
        let dy = y - cy;
        const len = Math.hypot(dx, dy) || 1;
        dx /= len;
        dy /= len;
        const reach = 28 + R * 0.18;
        const lx = x + dx * reach;
        const ly = y + dy * reach;
        const elbow = dx < 0 ? -12 : 12;

        if (front) {
          const on = n.id === s.selected;
          ctx.strokeStyle = `rgba(${RGB.cream},${0.7 * alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(lx, ly);
          ctx.lineTo(lx + elbow, ly);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${RGB.magenta},${alpha})`;
          ctx.lineWidth = on ? 3 : 2;
          ctx.beginPath();
          ctx.arc(x, y, on ? 10 + Math.sin(now / 150) * 2 : 6, 0, TAU);
          ctx.stroke();
          if (on) {
            ctx.beginPath();
            ctx.moveTo(x - 20, y);
            ctx.lineTo(x + 20, y);
            ctx.moveTo(x, y - 20);
            ctx.lineTo(x, y + 20);
            ctx.stroke();
          }
          ctx.fillStyle = `rgba(${RGB.yellow},${alpha})`;
        } else {
          ctx.fillStyle = `rgba(${RGB.magenta},0.3)`;
        }
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, TAU);
        ctx.fill();

        const pin = pins.current[n.id];
        const tag = tags.current[n.id];
        pin.style.transform = `translate(${x}px, ${y}px)`;
        pin.style.pointerEvents = front ? "auto" : "none";
        tag.style.transform = `translate(${lx + elbow * 1.2}px, ${ly}px)`;
        tag.style.opacity = front ? alpha : 0;
        tag.style.pointerEvents = alpha > 0.3 ? "auto" : "none";
        const side = dx < 0 ? "l" : "r";
        if (tag.dataset.side !== side) tag.dataset.side = side;
      }

      frameCb.current?.(q, now);
    };

    const frame = (now) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (!s.drag) {
        if (s.target) {
          const [step, angle] = toward(rotate(s.q, vecs[s.target]), 0.12);
          s.q = normalize(mul(step, s.q));
          if (angle < 0.002) s.target = null;
        } else {
          const speed = Math.hypot(s.vel[0], s.vel[1]);
          if (speed > 1e-5) {
            s.q = normalize(mul(axisAngle([s.vel[1], s.vel[0], 0], speed * dt), s.q));
            s.vel = s.vel.map((v) => v * 0.94 ** (dt / 16));
          } else if (!still && !s.selected) {
            s.q = normalize(mul(axisAngle(rotate(s.q, [0, 1, 0]), SPIN * dt), s.q));
          }
        }
      }
      draw(now);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // Drag to turn. Pointer capture starts only once the pointer has moved, so
    // a tap on a node still reaches its button as a click.
    const down = (e) => {
      if (e.button > 0) return;
      s.drag = {
        id: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        moved: false,
      };
      s.vel = [0, 0];
    };
    const move = (e) => {
      const d = s.drag;
      if (!d || e.pointerId !== d.id) return;
      if (!d.moved) {
        if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
        d.moved = true;
        s.target = null;
        el.setPointerCapture(e.pointerId);
      }
      const ax = (e.clientX - d.x) / R;
      const ay = (e.clientY - d.y) / R;
      const dtm = Math.max(1, e.timeStamp - d.t);
      s.q = normalize(mul(axisAngle([ay, ax, 0], Math.hypot(ax, ay)), s.q));
      s.vel = [ax / dtm, ay / dtm];
      Object.assign(d, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    };
    const up = (e) => {
      if (s.drag?.id !== e.pointerId) return;
      if (e.timeStamp - s.drag.t > 80) s.vel = [0, 0]; // held still before letting go: no fling
      s.drag = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      s.drag = null;
    };
  }, [active, nodes]);

  return (
    <div ref={box} className={`cursor-grab touch-none active:cursor-grabbing ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <span
        ref={axisTag}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-full pb-1 text-center font-cond text-[10px] leading-tight tracking-widest text-yellow"
      >
        TOWARDS
        <br />
        GALACTIC
        <br />
        ROTATION
      </span>
      <ul aria-label="Student projects">
        {nodes.map((n) => (
          <li key={n.id}>
            <button
              ref={(el) => (pins.current[n.id] = el)}
              type="button"
              aria-label={`${n.element} ${n.number}: ${n.title}`}
              aria-pressed={selected === n.id}
              className="absolute top-0 left-0 -mt-4 -ml-4 size-8 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-yellow"
              onFocus={() => (state.current.target = n.id)}
              onClick={() => onSelect(n.id)}
              onPointerEnter={() => onHover(n.id)}
              onPointerLeave={() => onHover(null)}
            />
            <span
              ref={(el) => (tags.current[n.id] = el)}
              aria-hidden="true"
              data-on={selected === n.id || undefined}
              className="group absolute top-0 left-0 -translate-y-1/2 cursor-pointer px-1 font-cond leading-none whitespace-nowrap opacity-0 data-on:bg-yellow data-[side=l]:-translate-x-full data-[side=l]:text-right"
              onClick={() => onSelect(n.id)}
              onPointerEnter={() => onHover(n.id)}
              onPointerLeave={() => onHover(null)}
            >
              <span className="text-[15px] font-semibold text-yellow group-data-on:text-void">
                {n.element}
                <sup className="ml-0.5 text-[9px]">{n.number}</sup>
              </span>
              <span className="block text-[10px] tracking-widest text-paper/70 group-data-on:text-void">{n.title}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

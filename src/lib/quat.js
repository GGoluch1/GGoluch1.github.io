// Unit quaternions [w, x, y, z] for turning the Melchior globe in any direction
// without gimbal lock. View space: x right, y up, z toward the viewer.

export function axisAngle([x, y, z], angle) {
  const len = Math.hypot(x, y, z);
  if (!len) return [1, 0, 0, 0];
  const s = Math.sin(angle / 2) / len;
  return [Math.cos(angle / 2), x * s, y * s, z * s];
}

export const mul = ([aw, ax, ay, az], [bw, bx, by, bz]) => [
  aw * bw - ax * bx - ay * by - az * bz,
  aw * bx + ax * bw + ay * bz - az * by,
  aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw,
];

export function normalize(q) {
  const len = Math.hypot(...q);
  return q.map((v) => v / len);
}

export const conjugate = ([w, x, y, z]) => [w, -x, -y, -z];

// v' = v + w·t + u×t, with t = 2(u×v)
export function rotate([w, x, y, z], [vx, vy, vz]) {
  const tx = 2 * (y * vz - z * vy);
  const ty = 2 * (z * vx - x * vz);
  const tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + y * tz - z * ty, vy + w * ty + z * tx - x * tz, vz + w * tz + x * ty - y * tx];
}

// Degrees on the globe to a unit vector. lat 0, lon 0 faces the viewer.
export function fromLatLon(lat, lon) {
  const a = (lat * Math.PI) / 180;
  const b = (lon * Math.PI) / 180;
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
}

// A step of the rotation that turns unit vector v (view space) to face the
// viewer: fraction t of the way. Returns [quaternion, remaining angle].
export function toward(v, t) {
  const angle = Math.acos(Math.min(1, Math.max(-1, v[2])));
  const axis = Math.hypot(v[0], v[1]) < 1e-9 ? [0, 1, 0] : [v[1], -v[0], 0]; // v × (0,0,1)
  return [axisAngle(axis, angle * t), angle];
}

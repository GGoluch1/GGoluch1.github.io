import assert from "node:assert/strict";
import test from "node:test";
import { axisAngle, fromLatLon, mul, normalize, rotate, toward } from "./quat.js";

const near = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6, `${a} ≉ ${b}`));

test("a quarter turn about y moves the front point to the right", () => {
  near(rotate(axisAngle([0, 1, 0], Math.PI / 2), [0, 0, 1]), [1, 0, 0]);
});

test("a quarter turn about x moves the front point down", () => {
  near(rotate(axisAngle([1, 0, 0], Math.PI / 2), [0, 0, 1]), [0, -1, 0]);
});

test("composed rotations apply right to left", () => {
  const q = mul(axisAngle([1, 0, 0], Math.PI / 2), axisAngle([0, 1, 0], Math.PI / 2));
  near(rotate(q, [0, 0, 1]), [1, 0, 0]);
});

test("toward() brings any node, even the far pole, to face the viewer", () => {
  for (const v of [fromLatLon(40, 120), fromLatLon(-70, -30), [0, 0, -1]]) {
    let q = [1, 0, 0, 0];
    for (let i = 0; i < 200; i++) q = normalize(mul(toward(rotate(q, v), 0.2)[0], q));
    near(rotate(q, v), [0, 0, 1]);
  }
});

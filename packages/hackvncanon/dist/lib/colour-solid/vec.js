/** Rows. */

const identity = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const length = a => Math.sqrt(dot(a, a));
const normalize = a => scale(a, 1 / length(a));
const xyz = a => [a[0], a[1], a[2]];
const mulMat3 = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
const mixMat3 = (a, b, t) => a.map((row, i) => row.map((v, j) => v + (b[i][j] - v) * t));
const sameMat3 = (a, b) => a.every((row, i) => row.every((v, j) => v === b[i][j]));

/** As Swift's `remainder(_:_:)`: the result lies in -y/2...y/2. */
const remainder = (x, y) => x - y * Math.round(x / y);

/** Smoothstep of 0...1. */
const smooth = t => t * t * (3 - 2 * t);

/** Half away from zero, as Swift's `rounded()`. */
const round = x => Math.sign(x) * Math.round(Math.abs(x));

export { add, cross, dot, identity, length, mixMat3, mulMat3, normalize, remainder, round, sameMat3, scale, smooth, sub, xyz };
//# sourceMappingURL=vec.js.map

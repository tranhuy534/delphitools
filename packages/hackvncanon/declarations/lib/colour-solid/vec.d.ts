export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];
/** Rows. */
export type Mat3 = [Vec3, Vec3, Vec3];
export declare const identity: Mat3;
export declare const add: (a: Vec3, b: Vec3) => Vec3;
export declare const sub: (a: Vec3, b: Vec3) => Vec3;
export declare const scale: (a: Vec3, s: number) => Vec3;
export declare const dot: (a: Vec3, b: Vec3) => number;
export declare const cross: (a: Vec3, b: Vec3) => Vec3;
export declare const length: (a: Vec3) => number;
export declare const normalize: (a: Vec3) => Vec3;
export declare const xyz: (a: Vec4) => Vec3;
export declare const mulMat3: (m: Mat3, v: Vec3) => Vec3;
export declare const mixMat3: (a: Mat3, b: Mat3, t: number) => Mat3;
export declare const sameMat3: (a: Mat3, b: Mat3) => boolean;
/** As Swift's `remainder(_:_:)`: the result lies in -y/2...y/2. */
export declare const remainder: (x: number, y: number) => number;
/** Smoothstep of 0...1. */
export declare const smooth: (t: number) => number;
/** Half away from zero, as Swift's `rounded()`. */
export declare const round: (x: number) => number;
//# sourceMappingURL=vec.d.ts.map
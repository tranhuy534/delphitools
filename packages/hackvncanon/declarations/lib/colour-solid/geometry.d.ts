import { type SolidSpace as Space } from '../colour-space.ts';
import { type Vec3, type Vec4 } from './vec.ts';
/** Share of a turn the cut takes out of a cylinder. */
export declare const wedge = 0.25;
export declare const steps = 128;
/** A sample closer to the surface than this gets `substeps` finer samples before the next one. */
export declare const nearSurface = 0.04;
export declare const substeps = 8;
/** Half-size of the CMYK box at 100 % black; 1 at 0 %. */
export declare const innerSize = 0.36;
/** Linear sRGB at a point of the OKLab or CIELAB box, unclamped, as the shader's `linearAt`. */
export declare function linearAt(p: Vec3, space: Space): Vec3;
/** The solid in its box, x y z each -1...1, y up. Mirrors the fragment shader: change both together. */
export declare class Geometry {
    readonly space: Space;
    /** Channels along x y z. */
    readonly pick: Vec3;
    readonly cut: Vec4;
    readonly slice: number | null;
    /** CMYK's black; 0 in every other space. */
    readonly black: number;
    constructor(space: Space, pick: Vec3, cut?: Vec4, slice?: number | null, black?: number);
    /** Half-size of the box. */
    get size(): number;
    channels(p: Vec3): Vec3;
    display(channels: Vec3): Vec3;
    /** Negative inside. */
    shape(p: Vec3): number;
    /** Positive inside the cut. */
    cutAway(p: Vec3): number;
    /** Negative inside. */
    solid(p: Vec3): number;
    /** Distance along `ray` to the slice where it is inside the solid. */
    sliceHit(o: Vec3, d: Vec3): number | undefined;
}
/** Distance along `ray` to the first point inside the solid. */
export declare function march(origin: Vec3, ray: Vec3, geometry: Geometry): number | undefined;
/**
 * A shell unrolled about the line facing the camera, lengths kept: an arc of
 * radius `radius / bend` through the shell's front line, flat at `bend` 0.
 * Mirrors `unrolledHit` in the fragment shader: change both together.
 */
export declare class Sheet {
    readonly radius: number;
    readonly facing: number;
    readonly bend: number;
    constructor(radius: number, facing: number, bend: number);
    get normal(): Vec3;
    get tangent(): Vec3;
    /** The sheet point of the shell point `turn` radians round from the facing hue, and whether it is on the far side. */
    place(turn: number, y: number): {
        point: Vec3;
        far: boolean;
    };
    /** Shell points whose sheet points lie under the ray, near side first. Assumes the camera faces the sheet head on. */
    shellPoints(origin: Vec3, ray: Vec3): Vec3[];
}
//# sourceMappingURL=geometry.d.ts.map
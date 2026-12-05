import { Geometry, Sheet } from './geometry.ts';
import { type Rgb } from '../colour.ts';
import { type SolidSpace as Space } from '../colour-space.ts';
import { type Camera, type Size } from './view.ts';
import { type Mat3, type Vec4 } from './vec.ts';
/** The shader's space numbers. */
export declare const shaderIds: Record<Space, number>;
/** Largest distance of the solid from its centre. */
export declare function radius(space: Space): number;
/** Timings in seconds, rates in radians. */
export declare const solidMotion: {
    /** Easing of `point` after an animated change. */
    readonly pointEase: 0.25;
    /** From one vision matrix to the next. */
    readonly visionEase: 0.35;
    /** For a new slice to grow out of the pick while the old one shrinks into it. */
    readonly sliceTurn: 0.4;
    /** For a shell to unroll or roll up. */
    readonly unrollTime: 0.6;
    /** The turn into and out of `isOrtho`. */
    readonly orthoTurn: 0.55;
    /** For the solid around a slice to fade to opaque and back. */
    readonly wholeFade: 0.2;
    readonly pitchLimit: 1.45;
    /** Per px of drag. */
    readonly turnRate: 0.009;
    /** Share of the fling speed kept after one second. */
    readonly flingKeep: 0.02;
    /** Per arrow key press. */
    readonly keyTurn: 0.1;
};
/** Camera distance in box units; far enough in `isOrtho` that the perspective no longer shows. */
export declare const distances: {
    readonly free: 6;
    readonly ortho: 80;
};
export interface Placed {
    x: number;
    y: number;
    /** Behind the solid, or on the far side of a sheet. */
    hidden: boolean;
}
export interface Overlays {
    pick: {
        at?: Placed;
        colour: Rgb;
    };
    marks: {
        at?: Placed;
        colour: Rgb;
    }[];
    labels: {
        letter: string;
        at?: {
            x: number;
            y: number;
        };
    }[];
    /** The sheet shows no axes. */
    labelsHidden: boolean;
    /** SVG path of CMYK's wireframe, in px. */
    tesseract?: string;
}
/**
 * The state of CanonColourSolid without the DOM: the camera, the eased
 * values and the picks. `redraw` runs after every change; `tick` advances
 * the running animations.
 */
export declare class SolidState {
    space: Space;
    /** The picked colour's channels; see `CanonColourSolidSignature`. */
    point: Vec4;
    /** The point as drawn; trails `point` while easing. */
    shown: Vec4;
    vision: Mat3;
    shownVision: Mat3;
    marks: Rgb[];
    cutsAway: boolean;
    sliceAxis: number | null;
    isOrtho: boolean;
    showsWhole: boolean;
    yaw: number;
    pitch: number;
    size: Size;
    /** False snaps every change, for reduced motion and the first arguments. */
    animates: boolean;
    private links;
    private pointFrom;
    private pointProgress;
    private visionFrom;
    private visionProgress;
    private markPoints;
    private oldSlice;
    private sliceProgress;
    /** 0 rolled, 1 flat, linear in time; `flatness` eases it. */
    private unroll;
    private unrollTarget;
    private afterUnroll?;
    private distance;
    private fitRadius;
    private lookAt;
    private freeAim?;
    private aimFrom?;
    private aimTo?;
    private aimProgress;
    private ghost;
    private spin;
    private redraw;
    constructor(space: Space, point: Vec4, redraw: () => void);
    get animating(): boolean;
    private start;
    private stop;
    setSpace(space: Space): void;
    /** Animated, the drawing eases to `next`, as a slider's fill does after a tap on its track. */
    setPoint(next: Vec4, animated: boolean): void;
    private assignPoint;
    /** Every drawn colour goes through `matrix` (rows on r, g, b), then clamps. */
    setVision(matrix: Mat3, animated: boolean): void;
    setMarks(marks: Rgb[]): void;
    setCutsAway(cutsAway: boolean): void;
    /** Index into `point` of the channel to slice along, 0...2, or null. */
    setSliceAxis(axis: number | null): void;
    setOrtho(isOrtho: boolean): void;
    setShowsWhole(showsWhole: boolean): void;
    /** Advances every running animation by `dt` seconds. */
    tick(dt: number): void;
    private step;
    private get wantsUnroll();
    private get flatness();
    /** The unrolling shell, undefined while rolled; faces the hue the camera looks at. */
    get sheet(): Sheet | undefined;
    private setUnroll;
    private finishUnroll;
    /** Flat at once, for a space change; a pending turn still runs. */
    private stopUnroll;
    private get currentAim();
    private reaim;
    /**
     * Faces the slice through the pick from the side the view is already on,
     * so the turn never passes edge on: a plane head on, the hue leaf square
     * to it, the height disc from above or below, the shell from outside at
     * the pick's hue.
     */
    private orthoAim;
    /** In `isOrtho` a hue leaf turns with the hue, so it keeps facing the viewer. */
    private followLeaf;
    private apply;
    private get ghostTarget();
    private fadeGhost;
    turn(dx: number, dy: number): void;
    /** A fling, in radians per second. */
    startSpin(vx: number, vy: number): void;
    stopSpin(): void;
    /** Drags turn the view; in `isOrtho` with a slice they move the pick instead. */
    get dragsTurn(): boolean;
    camera(size?: Size): Camera;
    private cut;
    geometry(): Geometry;
    private hit;
    /** Where a pointer meets the slice, or the solid when nothing is sliced. */
    private pickHit;
    nearPick(at: {
        x: number;
        y: number;
    }): boolean;
    /** Whether a drag from `at` begins: on the pick, or on the solid. */
    grabs(at: {
        x: number;
        y: number;
    }): boolean;
    /** Picks the colour under `at`; false when nothing is there. */
    pick(at: {
        x: number;
        y: number;
    }): boolean;
    /** `colour` as `vision` draws it. */
    seen(colour: Rgb): Rgb;
    private place;
    overlays(): Overlays;
    /** The 13 vec4 slots of the fragment shader's `u`, for a drawable of `width` by `height` px. */
    uniforms(width: number, height: number): Float32Array;
    /** How far the new slice reaches from the pick, and the old one, while they swap. */
    private sliceReaches;
    /** Distance from the pick to the slice's farthest point, so both slices of a swap change over its whole length. */
    private extent;
}
//# sourceMappingURL=solid.d.ts.map
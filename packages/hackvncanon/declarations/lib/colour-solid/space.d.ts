import type { Vec3, Vec4 } from './vec.ts';
/** sRGB, each 0...1 when in gamut. */
export interface Rgb {
    r: number;
    g: number;
    b: number;
}
/** A colour space the solid draws, as `CanonColourSolid.Space`. */
export type Space = 'rgb' | 'hsl' | 'hsb' | 'oklch' | 'oklab' | 'lch' | 'lab' | 'cmyk';
/** The order a picker lists them in. */
export declare const spaces: readonly Space[];
export declare const spaceNames: Record<Space, string>;
/** The shader's space numbers. */
export declare const shaderIds: Record<Space, number>;
export declare const oklabReach = 0.33;
export declare const labReach = 110;
export interface Channel {
    name: string;
    /** Slider range, in the channel's own units. */
    range: [number, number];
    /** Index into `point`. */
    axis: number;
    /** Units per 1 of `point`. */
    scale: number;
    decimals: number;
    /** Channel value at 0 of `point`. */
    offset: number;
    /** Second line under the name. */
    detail?: string;
}
/** The channels in the order a tool lists them. */
export declare function channels(space: Space): Channel[];
/** Channels run along the box's edges; the rest are hue, radius and height. */
export declare const isCartesian: (space: Space) => space is "rgb" | "hsl" | "lab" | "oklab" | "cmyk";
/** Largest distance of the solid from its centre. */
export declare function radius(space: Space): number;
/** The colour at `point`, in the order `CanonColourSolid.point` documents. */
export declare function colourAt(space: Space, point: Vec4): Rgb;
/** CMYK is the naive conversion: black takes the darkest channel, no ink limit or profile. */
export declare function pointFor(space: Space, colour: Rgb): Vec4;
/** `point` in `from` moved to `to`, through the colour it names. */
export declare const convertPoint: (from: Space, to: Space, point: Vec4) => Vec4;
export declare function hueRGB(h: number): Vec3;
export declare const clamp01: (v: number) => number;
export declare function hex(colour: Rgb): string;
/** Black type has more contrast on this colour than white. */
export declare function takesBlackInk(colour: Rgb): boolean;
export declare function labInverse(t: number): number;
/** Linear sRGB of a CIELAB colour, unclamped. */
export declare function labToLinear(l: number, a: number, b: number): Vec3;
/** Linear sRGB of an OKLab colour, unclamped. */
export declare function oklabToLinear(l: number, a: number, b: number): Vec3;
//# sourceMappingURL=space.d.ts.map
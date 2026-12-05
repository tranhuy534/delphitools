import { type Rgb, type Triple } from './colour.ts';
/**
 * The spaces of CanonColourSolid (Swift `CanonColourSolid.Space`), named by
 * their Swift cases and listed in picker order.
 */
export type SolidSpace = 'rgb' | 'hsl' | 'hsb' | 'oklch' | 'oklab' | 'lch' | 'lab' | 'cmyk';
export declare const solidSpaces: SolidSpace[];
export declare const spaceNames: Record<SolidSpace, string>;
/**
 * A pick's channels, each 0...1 (chroma may pass 1). Order: RGB r g b; HSL h
 * l s; Lab and OKLab a L b; CMYK c m y k; the rest hue, radius, height. Only
 * CMYK uses the fourth.
 */
export type SolidPoint = [number, number, number, number];
/** CanonColourSolid.Geometry */
export declare const oklabReach = 0.33;
export declare const labReach = 110;
export interface SolidChannel {
    name: string;
    /** Slider range, in the channel's own units. */
    min: number;
    max: number;
    /** Index into the point. */
    axis: number;
    /** Units per 1 of the point. */
    scale: number;
    decimals: number;
    /** Channel value at 0 of the point. */
    offset: number;
    /** Second line under the name. */
    detail?: string;
}
/** The channels in the order a tool lists them. */
export declare function channels(space: SolidSpace): SolidChannel[];
/** Channels run along the box's edges; the rest are hue, radius and height. */
export declare function isCartesian(space: SolidSpace): boolean;
export declare function colourAt(space: SolidSpace, [x, y, z, w]: SolidPoint): Triple;
export declare function pointFor(space: SolidSpace, colour: Rgb): SolidPoint;
/** `point` in `from` moved to `to`, through the colour it names. */
export declare const convertPoint: (from: SolidSpace, to: SolidSpace, point: SolidPoint) => SolidPoint;
//# sourceMappingURL=colour-space.d.ts.map
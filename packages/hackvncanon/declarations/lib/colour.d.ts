/**
 * Colour maths, ported from HackvnCore's HackvnColour. A colour is sRGB,
 * each channel 0...1 and unclamped until it is shown; every conversion goes
 * through sRGB.
 */
export type Rgb = readonly [r: number, g: number, b: number];
export type Triple = [number, number, number];
export type ColourFormat = 'hex' | 'rgb' | 'hsl' | 'lab' | 'lch' | 'oklab' | 'oklch';
export declare const colourFormats: ColourFormat[];
export declare const clamp01: (v: number) => number;
export declare function clamped(colour: Rgb): Triple;
/** `#RRGGBB`, upper case, clamped. */
export declare function hex(colour: Rgb): string;
/** Six or three hex digits, with or without `#`. */
export declare function parseHex(text: string): Triple | undefined;
export declare function rgb255(colour: Rgb): Triple;
/** Hue 0...360, saturation and lightness 0...100. */
export declare function hsl(colour: Rgb): Triple;
export declare function fromHsl(h: number, s: number, l: number): Triple;
/** Hue 0...360, saturation and brightness 0...1. */
export declare function hsb(colour: Rgb): Triple;
/** Hue 0...1 to the fully saturated sRGB colour at that hue. */
export declare function hueRgb(h: number): Triple;
export declare function fromHsb(h: number, s: number, b: number): Triple;
export declare function xyz(colour: Rgb): Triple;
/** CIELAB, D65. */
export declare function lab(colour: Rgb): Triple;
/** CIELAB to linear sRGB, unclamped: outside 0...1 is outside the gamut. */
export declare function labToLinear(l: number, a: number, b: number): Triple;
export declare function fromLab(l: number, a: number, b: number): Triple;
export declare function lch(colour: Rgb): Triple;
export declare function fromLch(l: number, c: number, h: number): Triple;
export declare function oklab(colour: Rgb): Triple;
/** OKLab to linear sRGB, unclamped: outside 0...1 is outside the gamut. */
export declare function oklabToLinear(l: number, a: number, b: number): Triple;
export declare function fromOklab(l: number, a: number, b: number): Triple;
export declare function oklch(colour: Rgb): Triple;
export declare function fromOklch(l: number, c: number, h: number): Triple;
/** Naive CMYK, each 0...1: black takes the darkest channel, no ink limit or profile. */
export declare function cmyk(colour: Rgb): [number, number, number, number];
export declare function fromCmyk(c: number, m: number, y: number, k: number): Triple;
/** WCAG 2.2 relative luminance. */
export declare function luminance(colour: Rgb): number;
export declare function contrastRatio(one: Rgb, two: Rgb): number;
/** WCAG 2.2 levels (1.4.3, 1.4.6, 1.4.11). */
export declare const contrastLevels: {
    readonly aaLarge: 3;
    readonly aa: 4.5;
    readonly aaa: 7;
};
/** Not rounded up: 4.499 shows 4.49, which fails 4.5. No trailing zeros. */
export declare function contrastFigure(ratio: number): string;
/** Black type has more contrast on this colour than white. */
export declare function takesBlackInk(colour: Rgb): boolean;
export declare function formatLabel(format: ColourFormat): string;
/** The colour as CSS-like text, in the decimals HackvnCore uses. */
export declare function formatColour(colour: Rgb, format: ColourFormat): string;
/**
 * Any notation the app reads: `#RRGGBB`, `RRGGBB`, `#RGB`, and rgb, hsl, lab,
 * lch, oklab and oklch functions with commas or spaces and optional `%`.
 */
export declare function parseColour(input: string): Triple | undefined;
//# sourceMappingURL=colour.d.ts.map
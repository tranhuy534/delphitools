export declare function clamp(value: number, min: number, max: number): number;
/** An integer typed into a field, or undefined for anything that is not one. */
export declare function parseInteger(text: string): number | undefined;
/** A decimal typed into a field; a comma counts as the decimal point. */
export declare function parseDecimal(text: string): number | undefined;
/** Rounded to `decimals` places, then clamped. */
export declare function roundDecimal(value: number, decimals: number, min: number, max: number): number;
/** Up to `decimals` places, trailing zeros dropped, no grouping, a full stop. */
export declare function formatDecimal(value: number, decimals: number): string;
/**
 * Snaps to multiples of `step` above `min` and clamps (CanonSlider). No step
 * or a step of 0 only clamps.
 */
export declare function snap(raw: number, min: number, max: number, step?: number): number;
/**
 * Pointer distance from the track, in px, at which dragging slows to a half,
 * a quarter and a tenth: pull away from the slider for fine control.
 */
export declare const fineTiers: readonly [{
    readonly distance: 60;
    readonly speed: 0.5;
}, {
    readonly distance: 120;
    readonly speed: 0.25;
}, {
    readonly distance: 180;
    readonly speed: 0.1;
}];
export declare function dragSpeed(distance: number): number;
//# sourceMappingURL=number.d.ts.map
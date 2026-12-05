/** Press and release feel shared by every canon control (CanonMotion). */
export declare const motion: {
    readonly pressScale: 0.97;
    /** Sink in px at the edge of a square control of the same area. */
    readonly tiltDepth: 11;
    readonly maxTiltDegrees: 22;
    readonly perspective: 600;
    readonly pressMs: 80;
    readonly releaseMs: 450;
    readonly releaseDamping: 0.45;
    /** Tilt while held follows the pointer this fast. */
    readonly followMs: 50;
};
/**
 * Transform for a control pressed at (x, y) in its own box; no point presses
 * the centre with no lean. The edge under the pointer sinks.
 */
export declare function pressedTransform(width: number, height: number, point?: {
    x: number;
    y: number;
}): string;
/**
 * A CSS linear() easing for a spring from rest that settles within the
 * animation's duration, as UIView's usingSpringWithDamping does.
 */
export declare function springEasing(damping: number, samples?: number): string;
/** Travel in px before a sideways pan judges the direction, and how many times the sideways travel must exceed the vertical. */
export declare const sidewaysJudgement: {
    readonly travel: 6;
    readonly ratio: 2;
};
/** A tap that moves a CanonImageCompare divider springs there. */
export declare const compareSpring: {
    readonly ms: 450;
    readonly damping: 0.7;
};
/** CanonGlyphFlow: seconds for glyphs to settle. */
export declare const glyphSettleMs = 450;
/** CanonGlyphFlow's settle curve: a damped spring with one overshoot, 0 to 1. */
export declare function glyphEased(progress: number): number;
/** A CSS linear() easing sampled from `curve` over 0 to 1. */
export declare function curveEasing(curve: (progress: number) => number, samples?: number): string;
/** CanonDialog and CanonSheet: in and out, the CanonMathInput sheet's curves. */
export declare const dialogMotion: {
    readonly inMs: 350;
    readonly outMs: 250;
    readonly inEasing: "cubic-bezier(0.2, 0.8, 0.2, 1)";
    readonly outEasing: "cubic-bezier(0.4, 0, 1, 1)";
    /** A centred dialog grows from this scale. */
    readonly scale: 0.96;
};
export declare function reducedMotion(): boolean;
/** A popover, menu or tooltip fades and grows in from this scale when it opens; it closes at once. */
export declare const popover: {
    readonly ms: 120;
    readonly scale: 0.97;
};
/** Plays the opening of a popover on `panel`, unless motion is reduced. */
export declare function popIn(panel: HTMLElement): void;
/**
 * Captures the pointer for a drag and keeps a text selection from starting
 * until the press ends: WebKit selects the text a captured drag crosses and
 * scrolls to follow it. A pointer already gone, as a synthetic event's is,
 * makes Firefox throw, so it is not captured.
 */
export declare function capture(element: Element, pointerId: number): void;
//# sourceMappingURL=motion.d.ts.map
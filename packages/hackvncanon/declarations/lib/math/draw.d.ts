import { type Keyed } from './morph.ts';
import type { Atom, Box, Rect } from './typeset.ts';
/** `atom` drawn at `frame` (CanonMath.draw); a glyph run scales with the frame's height. */
export declare function atomElement(atom: Atom, frame?: Rect): SVGElement;
/** Draws `box` into `svg` at its own size; the viewBox lets CSS scale it down to fit. */
export declare function drawBox(svg: SVGSVGElement, box: Box): void;
/**
 * Typeset atoms moving from one arrangement to the next (CanonMathMorph): an
 * atom whose key stays slides and resizes on a damped spring, a new one grows
 * in, a removed one fades. Draws into an SVG group in pixel coordinates.
 */
export declare class MathMorph {
    #private;
    private group;
    constructor(group: SVGGElement);
    /** Renames the shown atoms, so the next `show` moves them to where their new keys are. */
    rename(transform: (key: string) => string): void;
    show(next: Keyed[], animated: boolean): void;
    /** Jumps to the end. */
    land(): void;
}
//# sourceMappingURL=draw.d.ts.map
import type { Atom, Rect } from './typeset.ts';
export interface Placed {
    atom: Atom;
    /** Where the atom is drawn; `atom.frame` keeps its set size. */
    frame: Rect;
    alpha: number;
}
export interface Keyed {
    key: string;
    placed: Placed;
}
export declare const settleSeconds = 0.55;
/** Keys each atom by its mark and the count of that mark before it, so a glyph that stays keeps its key. */
export declare function keyed(atoms: Atom[], prefix: string, place?: (atom: Atom) => Placed): Keyed[];
/** Damped spring with one overshoot, at progress 0 to 1. */
export declare function eased(progress: number): number;
/** A CSS linear() easing sampling `eased`. */
export declare function morphEasing(samples?: number): string;
/** A glyph run grows about its centre on the baseline, a shape about its centre. */
export declare function grown(placed: Placed, scale: number): Rect;
//# sourceMappingURL=morph.d.ts.map
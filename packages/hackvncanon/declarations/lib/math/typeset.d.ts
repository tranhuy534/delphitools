import { type Fence, type Node } from './node.ts';
export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}
export type Mark = {
    m: 'glyphs';
    text: string;
    italic: boolean;
} | {
    m: 'rule';
} | {
    m: 'paren';
    open: boolean;
}
/** Half of a floor or ceiling bracket. */
 | {
    m: 'corner';
    open: boolean;
    floor: boolean;
} | {
    m: 'radical';
} | {
    m: 'hole';
};
export type Ink = 'input' | 'result' | 'accent';
export interface Atom {
    mark: Mark;
    /** Glyphs: x is the pen position, y the baseline and height the font size. Shapes: their bounds. */
    frame: Rect;
    /** Stroke width of a shape. */
    weight: number;
    ink: Ink;
}
/** A place the editing caret can stand: an index in an edited row, and the caret's line. */
export interface Caret<Row = unknown> {
    row: Row;
    index: number;
    rect: Rect;
}
/** Glyph measurements at a font size: advance width and ink bounds about the baseline, both positive. */
export interface Metrics {
    measure(text: string, italic: boolean, size: number): {
        width: number;
        ascent: number;
        descent: number;
    };
    xHeight(size: number, italic: boolean): number;
}
/** Atoms placed around a baseline at y = 0, y growing downwards, and the caret stops among them when edited. */
export declare class Box {
    atoms: Atom[];
    carets: Caret[];
    width: number;
    ascent: number;
    descent: number;
    constructor(width?: number, ascent?: number, descent?: number, atoms?: Atom[]);
    get height(): number;
    append(other: Box, gap?: number): this;
    /** Adds `other`'s atoms and carets moved by `x` and `y`; the size stays for the caller to set. */
    embed(other: Box, x: number, y?: number): void;
    /** Moved down by `y`; a negative `y` raises it. */
    lowered(y: number): Box;
}
export declare function isBare(node: Node): boolean;
/**
 * Sets a tree at `size` in the maths serif. Levels follow TeX: 0 display,
 * 1 text (a fraction's parts, same size), 2 script, 3 script-script.
 */
export declare class Typesetter {
    metrics: Metrics;
    size: number;
    ink: Ink;
    constructor(metrics: Metrics, size: number, ink?: Ink);
    points(level: number): number;
    script(level: number): number;
    text(string: string, { italic, level, scale, ink }?: {
        italic?: boolean | undefined;
        level?: number | undefined;
        scale?: number | undefined;
        ink?: Ink | undefined;
    }): Box;
    private operand;
    layout(node: Node, level?: number): Box;
    private call;
    /** A function's name as a calculator prints it: `ln` for nerdamer's natural `log`, `log` for `log10`, sin⁻¹ for `asin`. */
    functionName(name: string, level: number): Box;
    /** Absolute value bars, or floor or ceiling brackets, around `content`. */
    fence(kind: Fence, content: Box, level: number): Box;
    /** A radical with its index over the sign's short stroke. */
    indexedRadical(index: Box, content: Box, level: number): Box;
    /** `log` with its base lowered after it. */
    logBase(base: Box, level: number): Box;
    /** Σ or Π on the axis with its limits centred above and below. */
    series(glyph: string, below: Box, above: Box, level: number): Box;
    /** ∫ on the axis, with its bounds at the top and bottom of its right side when given. */
    integralSign(lower: Box | undefined, upper: Box | undefined, level: number): Box;
    /** The `dx` closing an integral. */
    differential(variable: Box, level: number): Box;
    /** d over d and the variable, as a fraction. */
    derivativeOperator(variable: Box, level: number): Box;
    /** `lim` with the variable's approach set small under it. */
    limitOperator(variable: Box, approach: Box, level: number): Box;
    /** Two lines centred on the axis with no bar: a binomial coefficient's inside. */
    stacked(top: Box, bottom: Box, level: number): Box;
    /** ₙPᵣ, as a calculator prints it. */
    permutation(n: Box, r: Box, level: number): Box;
    /** A dashed box for an operand still to be typed. */
    hole(level: number, ink?: Ink): Box;
    /** Absolute value bars around `content`. */
    bars(content: Box, level: number): Box;
    /** A function's argument: bare when it is one letter or number (`sin x`), bracketed otherwise. */
    private argument;
    private listed;
    private superscript;
    /** An exponent lifted to sit over a base whose ascent is `ascent`. */
    raised(exponent: Box, ascent: number, level: number): Box;
    fraction(top: Box, bottom: Box, level: number): Box;
    radical(content: Box, level: number): Box;
    /** Font brackets around content of about one line, drawn brackets around taller content. */
    parens(content: Box, level: number): Box;
}
//# sourceMappingURL=typeset.d.ts.map
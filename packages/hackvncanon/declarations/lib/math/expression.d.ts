import { type Fence } from './node.ts';
import { Box, type Typesetter } from './typeset.ts';
/** A run of items in an edited expression; some items hold rows of their own, their slots. */
export declare class Row {
    items: Item[];
    constructor(items?: Item[]);
}
export type Item = 
/** A digit, a letter, an operator sign, π, e, i or ∞. */
{
    kind: 'symbol';
    symbol: string;
} | {
    kind: 'fraction';
    top: Row;
    bottom: Row;
}
/** An exponent on the item before it. */
 | {
    kind: 'power';
    exponent: Row;
} | {
    kind: 'root';
    radicand: Row;
} | {
    kind: 'nthRoot';
    index: Row;
    radicand: Row;
} | {
    kind: 'group';
    inner: Row;
} | {
    kind: 'fence';
    fence: Fence;
    inner: Row;
}
/** A function under nerdamer's name (`log` is ln, `log10` is log), one slot per argument. */
 | {
    kind: 'function';
    name: string;
    args: Row[];
} | {
    kind: 'logBase';
    base: Row;
    argument: Row;
} | {
    kind: 'series';
    product: boolean;
    index: Row;
    from: Row;
    to: Row;
    body: Row;
}
/** Bounds are absent for an indefinite integral. */
 | {
    kind: 'integral';
    lower?: Row;
    upper?: Row;
    body: Row;
} | {
    kind: 'derivative';
    body: Row;
} | {
    kind: 'limit';
    to: Row;
    body: Row;
} | {
    kind: 'binomial';
    n: Row;
    r: Row;
} | {
    kind: 'permutation';
    n: Row;
    r: Row;
};
/** An item's slots in the order the caret walks them. */
export declare function slots(item: Item): Row[];
export type Key = {
    kind: 'symbol';
    symbol: string;
} | {
    kind: 'fraction' | 'divide' | 'power' | 'square' | 'cube' | 'inverse' | 'root' | 'cubeRoot' | 'nthRoot' | 'logBase' | 'scientific' | 'open' | 'close' | 'derivative' | 'limit' | 'binomial' | 'permutation' | 'left' | 'right' | 'up' | 'down' | 'delete' | 'clear';
}
/** The base, then an exponent slot: 10^□, e^□. */
 | {
    kind: 'exponential';
    base: string;
} | {
    kind: 'fence';
    fence: Fence;
} | {
    kind: 'function';
    name: string;
    arity: number;
} | {
    kind: 'series';
    product: boolean;
} | {
    kind: 'integral';
    bounded: boolean;
};
export declare function sameKey(a: Key, b: Key): boolean;
/** True when the key opens an empty slot for what is typed next. */
export declare function opensSlot(key: Key): boolean;
/**
 * An expression edited in two dimensions, as on a MathPrint calculator: a
 * fraction has numerator and denominator slots, an exponent is raised, a root
 * has a slot under it, brackets grow. It reads and writes the text syntax
 * nerdamer takes.
 */
export declare class Expression {
    root: Row;
    caret: {
        row: Row;
        index: number;
    };
    /** The variable of derivatives, integrals and limits. */
    variable: string;
    constructor(text?: string, variable?: string);
    get text(): string;
    apply(key: Key): void;
    private insert;
    /** The item holding `row`: the row it is in, its index there, and which of its slots `row` is. */
    parent(row: Row): {
        row: Row;
        index: number;
        slot: number;
    } | undefined;
    private moveLeft;
    private moveRight;
    /** To the slot above or below in the nearest structure that has one; up into a neighbouring exponent, down out of one. */
    private moveVertically;
    /**
     * A symbol or an empty structure goes; a filled structure is entered from
     * its end. At the start of a first slot, the structure is taken apart and
     * its contents stay in its place.
     */
    private delete;
}
/** nerdamer's syntax, with `*` wherever two operands meet. */
export declare function rowText(row: Row, variable: string): string;
/** Items for text in nerdamer's syntax; text that does not parse comes in as one symbol per character. */
export declare function items(text: string): Item[];
/**
 * An edited row set with its caret stops. An empty slot shows a dashed box,
 * lit while the caret is in it.
 */
export declare function layoutRow(setter: Typesetter, row: Row, { level, caret, variable, isSlot, }?: {
    level?: number;
    caret?: Row;
    variable?: string;
    isSlot?: boolean;
}): Box;
//# sourceMappingURL=expression.d.ts.map
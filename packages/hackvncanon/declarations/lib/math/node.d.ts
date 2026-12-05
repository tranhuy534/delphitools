/** Expressions in nerdamer's syntax as a tree (CanonMath.Node). */
export type Node = {
    k: 'number';
    v: string;
}
/** Italic when it is a letter; `pi` and `Infinity` show as signs. */
 | {
    k: 'symbol';
    v: string;
}
/** Upright text: an operator's `d`, a relation's empty side. */
 | {
    k: 'word';
    v: string;
}
/** A missing operand in unfinished input. */
 | {
    k: 'hole';
} | {
    k: 'negate';
    a: Node;
}
/** Terms; a subtracted term is a `negate`. */
 | {
    k: 'sum';
    items: Node[];
} | {
    k: 'product';
    items: Node[];
} | {
    k: 'quotient';
    a: Node;
    b: Node;
} | {
    k: 'power';
    a: Node;
    b: Node;
} | {
    k: 'call';
    name: string;
    items: Node[];
} | {
    k: 'factorial';
    a: Node;
} | {
    k: 'relation';
    op: string;
    a: Node;
    b: Node;
} | {
    k: 'sub';
    a: Node;
    v: string;
} | {
    k: 'list';
    items: Node[];
}
/** Always in parentheses. */
 | {
    k: 'group';
    a: Node;
} | {
    k: 'derivative';
    a: Node;
    v: string;
} | {
    k: 'integral';
    a: Node;
    v: string;
};
export type Fence = 'abs' | 'floor' | 'ceil';
export declare const N: {
    number: (v: string) => Node;
    symbol: (v: string) => Node;
    word: (v: string) => Node;
    hole: Node;
    negate: (a: Node) => Node;
    sum: (items: Node[]) => Node;
    product: (items: Node[]) => Node;
    quotient: (a: Node, b: Node) => Node;
    power: (a: Node, b: Node) => Node;
    call: (name: string, items: Node[]) => Node;
    factorial: (a: Node) => Node;
    relation: (op: string, a: Node, b: Node) => Node;
    sub: (a: Node, v: string) => Node;
    list: (items: Node[]) => Node;
    group: (a: Node) => Node;
    derivative: (a: Node, v: string) => Node;
    integral: (a: Node, v: string) => Node;
};
export declare function same(a: Node, b: Node): boolean;
export declare const functions: Set<string>;
/** Calls set as their own notation, with no function spacing. */
export declare const structural: Set<string>;
/** Inverse functions, set as the function with a raised −1. */
export declare const inverses: Set<string>;
export declare function shown(symbol: string): string;
export declare const isLetter: (c: string | undefined) => boolean;
/** Letters are italic; constants shown as signs (π, ∞, ∅) are upright. */
export declare function isItalic(text: string): boolean;
/**
 * The tree of `text`; undefined when there is nothing, or when input is left
 * over that does not parse, such as an unopened bracket. An operand still to
 * be typed is a hole, a bracket still open is closed.
 */
export declare function parse(text: string): Node | undefined;
/**
 * A result as it is written by hand: powers of the variable falling, a
 * positive term first, negative powers and rational coefficients as
 * fractions, a power of a half as a root. Typed input is set as typed instead.
 */
export declare function present(node: Node): Node;
/** Total power of the letters in a term; constants and functions count nothing. */
export declare function degree(node: Node): number;
//# sourceMappingURL=node.d.ts.map
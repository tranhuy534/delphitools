/** The number a figure's text starts with, which sets the roll direction; 0 when none. */
export declare function leadingNumber(text: string): number;
/**
 * Characters of `after` that differ from `before`, compared from the end so
 * the units digit lines up with the units digit. `old` is the character that
 * stood there, or undefined for a new place.
 */
export declare function changedFromEnd(before: string, after: string): {
    index: number;
    old: string | undefined;
}[];
//# sourceMappingURL=figure.d.ts.map
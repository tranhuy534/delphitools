export interface Size {
    width: number;
    height: number;
}
export interface Rect extends Size {
    x: number;
    y: number;
}
/** Height of a line, the room a picture leaves on its top and leading sides for a pair, and the default gap to the picture. */
export declare const dimensionLine: {
    readonly height: 32;
    readonly room: 44;
    readonly gap: 12;
};
/**
 * Frame for a picture of `size` fitted into `area`, leaving room for the
 * dimension lines on the top and leading sides, the group centred. Inline
 * offsets are from the leading edge, so they hold in either direction.
 */
export declare function sheet(size: Size, area: Rect): Rect;
/**
 * The across line over `span` and the down line beside its leading side,
 * before its quarter turn, each `gap` outside `edge`.
 */
export declare function dimensionLines(span: Rect, edge?: Rect, gap?: number): {
    across: Rect;
    down: Rect;
};
//# sourceMappingURL=dimension-line.d.ts.map
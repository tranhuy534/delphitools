export type GlyphKind = 'glyph' | 'space' | 'newline';
export interface Frame {
    x: number;
    y: number;
    width: number;
    height: number;
}
/**
 * Glyph widths wrapped into rows, words kept whole unless one is wider than
 * a row (CanonGlyphRows). Frames sit in a block whose first row starts at y 0.
 */
export declare function glyphRows(widths: number[], kinds: GlyphKind[], width: number, gap: number, height: number, pitch: number): {
    frames: Frame[];
    rows: number;
};
//# sourceMappingURL=glyph-rows.d.ts.map
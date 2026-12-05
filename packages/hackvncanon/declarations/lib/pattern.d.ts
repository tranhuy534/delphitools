/** Tile side and symbol size of the banner pattern (CanonPattern), in px. */
export declare const patternTile: {
    readonly side: 92;
    readonly symbol: 24;
};
/**
 * A CSS url() for `--canon-pattern`: the symbol twice on the diagonal of a
 * 92 px tile. Canvases with a pattern use it as a mask, so the symbol's
 * colours do not matter, only its shape.
 */
export declare function canonPatternTile(symbolSvg: string): string;
//# sourceMappingURL=pattern.d.ts.map
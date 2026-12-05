/** 1024-based, one decimal from KB up: 512 B, 1.5 KB, 3.0 MB. */
export declare function formatBytes(bytes: number): string;
/** Negative means smaller than the original. */
export declare function savingsPercent(before: number, after: number): number;
/** The saving without its unit: −60, +50, ±0. */
export declare function savingsFigure(before: number, after: number): string;
export interface CompressionScale {
    /** Both sizes are above zero. */
    known: boolean;
    grew: boolean;
    /** The result bar's share of the original's, 0 to 1. */
    share: number;
    /** The saving, or a dash before a result. */
    figure: string;
    unit?: string;
}
export declare function compressionScale(before: number, after: number): CompressionScale;
/** A bar's label: the name, two spaces and the size when there is one. */
export declare function barLabel(label: string, bytes: number): string;
/** Spare room the fill must have beside its label for the label to sit inside it. */
export declare const labelSpare = 20;
//# sourceMappingURL=compression.d.ts.map
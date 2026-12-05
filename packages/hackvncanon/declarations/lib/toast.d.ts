export interface Box {
    left: number;
    top: number;
    right: number;
    bottom: number;
}
/** Seconds a CanonToast stays after the last show. */
export declare const toastHold = 1.4;
/** The copied value, when it is one short line. */
export declare function toastDetail(detail?: string): string | undefined;
/**
 * Where the toast's bottom centre goes: centred on the column, at its bottom,
 * or above a pointer that landed near that bottom.
 */
export declare function placeToast(column: Box, height: number, pointer?: {
    x: number;
    y: number;
}): {
    x: number;
    bottom: number;
};
//# sourceMappingURL=toast.d.ts.map
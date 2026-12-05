import CanonDialog, { type CanonDialogSignature } from './canon-dialog';
import '../styles/tokens.css';
import './canon-sheet.css';
export type CanonSheetEdge = 'start' | 'end' | 'top' | 'bottom';
export interface CanonSheetSignature extends CanonDialogSignature {
    Args: Omit<CanonDialogSignature['Args'], 'alert'> & {
        /** The edge it slides in from; start and end follow the writing direction. Default bottom. */
        edge?: CanonSheetEdge;
    };
}
/**
 * CanonDialog anchored to an edge of the window, sliding in from it: the
 * iOS sheet at the bottom, a side panel at start or end.
 */
export default class CanonSheet extends CanonDialog<CanonSheetSignature['Args']> {
    get edge(): CanonSheetEdge;
    get classNames(): string;
    keyframes(): Keyframe[];
}
//# sourceMappingURL=canon-sheet.d.ts.map
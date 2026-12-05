import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-grid.css';
export interface CanonGridSignature {
    Args: {
        /** Cells per row at most; default all in one row. */
        columns?: number;
        /** Draws the outer hairline; leave off inside CanonRows or a CanonRow. */
        boxed?: boolean;
    };
    Blocks: {
        default: [];
    };
    Element: HTMLDivElement;
}
/**
 * Equal cells divided by hairlines. Rows are balanced, so four cells at
 * three columns give two rows of two; the last cell of a short row spans the
 * rest. Filling buttons with a symbol all show the symbol alone when any
 * one title does not fit.
 */
declare const CanonGrid: TOC<CanonGridSignature>;
export default CanonGrid;
//# sourceMappingURL=canon-grid.d.ts.map
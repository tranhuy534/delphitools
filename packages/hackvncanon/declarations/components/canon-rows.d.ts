import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-rows.css';
export interface CanonRowsSignature {
    Args: {
        /** Draws the 2 px tool frame around the rows. */
        framed?: boolean;
    };
    Blocks: {
        default: [];
    };
    Element: HTMLDivElement;
}
/** Rows separated by hairlines: the gaps show the border colour. */
declare const CanonRows: TOC<CanonRowsSignature>;
export default CanonRows;
//# sourceMappingURL=canon-rows.d.ts.map
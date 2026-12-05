import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-detent-wheel-row.css';
export interface CanonDetentWheelRowSignature {
    Args: {
        /** From CanonDetentWheel's block: 1 on the centre line, 0 a row or more away. */
        focus: number;
    };
    Blocks: {
        default: [];
    };
    Element: HTMLDivElement;
}
/** A centred label for a CanonDetentWheel row that brightens as it nears the centre line. */
declare const CanonDetentWheelRow: TOC<CanonDetentWheelRowSignature>;
export default CanonDetentWheelRow;
//# sourceMappingURL=canon-detent-wheel-row.d.ts.map
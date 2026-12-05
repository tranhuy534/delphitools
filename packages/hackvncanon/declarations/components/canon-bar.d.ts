import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-bar.css';
export interface CanonBarSignature {
    Args: {
        /** Filled share of the width, 0 to 1. */
        share: number;
        /** CSS colour of the fill; default the primary colour. */
        fill?: string;
        /** CSS colour of the track; default the muted colour. */
        track?: string;
    };
    Element: HTMLDivElement;
}
/** A bar filled from the leading edge. */
declare const CanonBar: TOC<CanonBarSignature>;
export default CanonBar;
//# sourceMappingURL=canon-bar.d.ts.map
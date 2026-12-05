import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-compression-scale.css';
export interface CanonCompressionScaleSignature {
    Args: {
        /** The original's size in bytes; 0 before a file. */
        before: number;
        /** The result's size in bytes; 0 before a result. */
        after: number;
        /** The result bar's label. */
        format: string;
        /** Shows the loader beside the figure. */
        working?: boolean;
    };
    Element: HTMLDivElement;
}
/** Two bars to one scale, the original's bytes over the result's, with the saving as a figure. */
declare const CanonCompressionScale: TOC<CanonCompressionScaleSignature>;
export default CanonCompressionScale;
//# sourceMappingURL=canon-compression-scale.d.ts.map
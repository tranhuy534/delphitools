import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-dimension-line.css';
export interface CanonDimensionLineSignature {
    Args: {
        pixels: number;
        /** Turned a quarter, reading upwards, beside the leading side of what it measures. */
        down?: boolean;
        /** Muted rule and ticks, no figure: an empty picture keeps a loaded one's frame without stale sizes. */
        blank?: boolean;
    };
    Element: HTMLSpanElement;
}
/**
 * A measured span: a rule with end ticks along its bottom edge, the pixel
 * figure centred above it. Placed by the consumer with inset and size
 * properties (`dimensionLines` in `lib/dimension-line.ts`), before the turn.
 */
declare const CanonDimensionLine: TOC<CanonDimensionLineSignature>;
export default CanonDimensionLine;
//# sourceMappingURL=canon-dimension-line.d.ts.map
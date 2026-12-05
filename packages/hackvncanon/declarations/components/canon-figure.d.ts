import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-figure.css';
export interface CanonFigureSignature {
    Args: {
        text: string;
        /** Set smaller after the figure. */
        unit?: string;
        /** Font size in px; default 40. */
        size?: number;
        /** CSS colour; default the primary colour. A change fades. */
        colour?: string;
        /** Outline and soft shadow in this CSS colour, for a figure over a picture. */
        halo?: string;
        /** False shows a new text without rolling. */
        animated?: boolean;
    };
    Element: HTMLDivElement;
}
/** A calculated figure whose changed characters roll. */
declare const CanonFigure: TOC<CanonFigureSignature>;
export default CanonFigure;
//# sourceMappingURL=canon-figure.d.ts.map
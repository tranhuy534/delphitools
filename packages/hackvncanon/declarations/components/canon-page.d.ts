import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-page.css';
export interface CanonPageSignature {
    Args: {
        /** Widest a section gets, in px; null for no cap. Default 720. */
        maxWidth?: number | null;
    };
    Blocks: {
        default: [];
    };
    Element: HTMLDivElement;
}
/**
 * Scrolling tool body. Sections are centred, capped at maxWidth and inset by
 * the panel padding; a CanonCanvas section spans the full width instead
 * (CanonPage and CanonPaddedSection).
 */
declare const CanonPage: TOC<CanonPageSignature>;
export default CanonPage;
//# sourceMappingURL=canon-page.d.ts.map
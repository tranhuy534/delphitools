import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-preview-panel.css';
export interface CanonPreviewPanelSignature {
    Args: {
        caption: string;
        /** Trailing note in the caption row, such as the size. */
        detail?: string;
    };
    Blocks: {
        default: [];
    };
    Element: HTMLElement;
}
/** Framed preview: caption row, hairline, then the content flush beneath. */
declare const CanonPreviewPanel: TOC<CanonPreviewPanelSignature>;
export default CanonPreviewPanel;
//# sourceMappingURL=canon-preview-panel.d.ts.map
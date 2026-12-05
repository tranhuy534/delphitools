import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-text-area.css';
export interface CanonTextAreaSignature {
    Args: {
        value?: string;
        placeholder?: string;
        /** Fixed height in px; default 200. The text scrolls inside it. */
        height?: number;
        /** Called for typed edits, not for a new `value`. */
        onChange?: (value: string) => void;
    };
    Element: HTMLTextAreaElement;
}
/** Multi-line monospaced input, wrapping, with its own scrolling. */
declare const CanonTextArea: TOC<CanonTextAreaSignature>;
export default CanonTextArea;
//# sourceMappingURL=canon-text-area.d.ts.map
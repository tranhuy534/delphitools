import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-big-number-field.css';
export interface CanonBigNumberFieldSignature {
    Args: {
        /** The field's text; the tool parses it and sets it. */
        value?: string;
        placeholder?: string;
        /** Centred under the number. */
        unit?: string;
        /** Called with -1 or 1 by the step buttons (repeating while held) and the arrow keys. */
        onStep: (direction: -1 | 1) => void;
        /** Called on every edit with the typed text. */
        onInput?: (text: string) => void;
        /** Typing ended: the field lost focus or Return was pressed. */
        onEndEditing?: () => void;
        labelledBy?: string;
        label?: string;
        disabled?: boolean;
    };
    Element: HTMLDivElement;
}
/** A tool's main number, large and centred over its unit, between step buttons. */
declare const CanonBigNumberField: TOC<CanonBigNumberFieldSignature>;
export default CanonBigNumberField;
//# sourceMappingURL=canon-big-number-field.d.ts.map
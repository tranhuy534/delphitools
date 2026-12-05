import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-text-cell.css';
export interface CanonTextCellSignature {
    Args: {
        value?: string;
        placeholder?: string;
        /** Called on every edit. */
        onChange?: (value: string) => void;
    };
    Element: HTMLInputElement;
}
/** Text field that meets its row's edges. */
declare const CanonTextCell: TOC<CanonTextCellSignature>;
export default CanonTextCell;
//# sourceMappingURL=canon-text-cell.d.ts.map
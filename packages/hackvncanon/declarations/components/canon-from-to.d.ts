import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-from-to.css';
export interface CanonFromToSignature {
    Args: {
        items: string[];
        from?: number;
        to?: number;
        /** Accessible names of the two menus; default From and To. */
        fromLabel?: string;
        toLabel?: string;
        disabled?: boolean;
        onFromChange?: (index: number) => void;
        onToChange?: (index: number) => void;
    };
    Element: HTMLDivElement;
}
/** Two menus of the same choices with an arrow between: a conversion from one to the other. */
declare const CanonFromTo: TOC<CanonFromToSignature>;
export default CanonFromTo;
//# sourceMappingURL=canon-from-to.d.ts.map
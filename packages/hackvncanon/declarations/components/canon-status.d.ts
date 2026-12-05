import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-status.css';
export type CanonStatusTone = 'ok' | 'warn' | 'muted';
export interface CanonStatusSignature {
    Args: {
        text: string;
        tone: CanonStatusTone;
        /** A padded row of its own for a CanonRows. */
        row?: boolean;
    };
    Element: HTMLDivElement;
}
/** A short state word in the colour of its tone: ok, warn or muted. */
declare const CanonStatus: TOC<CanonStatusSignature>;
export default CanonStatus;
//# sourceMappingURL=canon-status.d.ts.map
import Component from '@glimmer/component';
import type CanonToastService from '../services/canon-toast.ts';
import '../styles/tokens.css';
import './canon-toast.css';
export interface CanonToastSignature {
    Element: HTMLDivElement;
}
/**
 * The toast outlet. Render it once, near the root of the app; the
 * canon-toast service shows it. It fades in, stays 1.4 s after the last show
 * and fades out; a show while visible bumps it.
 */
export default class CanonToast extends Component<CanonToastSignature> {
    toast: CanonToastService;
    /** Changes on every show, so a screen reader reads each one. */
    get announcement(): "" | "Copied" | "Copied ";
    present: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [number, boolean];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
}
//# sourceMappingURL=canon-toast.d.ts.map
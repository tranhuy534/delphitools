import Component from '@glimmer/component';
import type CanonToastService from '../services/canon-toast.ts';
import '../styles/tokens.css';
import './canon-code-block.css';
export interface CanonCodeBlockSignature {
    Args: {
        code: string;
        /** Shown uppercased in a heading bar above the code; without it the copy button sits below. */
        language?: string;
        /** Taller code scrolls inside the block. */
        maxHeight?: number;
    };
    Element: HTMLDivElement;
}
/** Monospaced, selectable code with a copy button. Lines do not wrap; the block scrolls sideways. */
export default class CanonCodeBlock extends Component<CanonCodeBlockSignature> {
    #private;
    toast: CanonToastService;
    copied: boolean;
    get style(): import("@ember/template").TrustedHTML | undefined;
    copy: () => Promise<void>;
    willDestroy(): void;
}
//# sourceMappingURL=canon-code-block.d.ts.map
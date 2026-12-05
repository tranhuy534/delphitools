import type { TOC } from '@ember/component/template-only';
import '../styles/tokens.css';
import './canon-loader.css';
export type CanonLoaderMode = 'snake' | 'comet' | 'dot' | 'twin' | 'thinking';
export interface CanonLoaderSignature {
    Args: {
        /** Default snake. thinking swings back and forth. */
        mode?: CanonLoaderMode;
        /** Runs anticlockwise; thinking ignores it. */
        reverse?: boolean;
        /** Cell side in px; default 8. */
        cell?: number;
        /** Gap between cells in px; default 2. */
        gap?: number;
    };
    Element: HTMLDivElement;
}
/**
 * 3 x 3 cell loader in the current colour, the web nds-loader: a lit head
 * runs clockwise round the eight outer cells over a lit centre.
 */
declare const CanonLoader: TOC<CanonLoaderSignature>;
export default CanonLoader;
//# sourceMappingURL=canon-loader.d.ts.map
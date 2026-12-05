import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-canvas.css';
export interface CanonCanvasSignature {
    Args: {
        /** Fixed height of the band in px, rules included. */
        height?: number;
        /** Width over height of the content; used when `height` is not set. */
        aspect?: number;
        /** Caps the band's height in a wide column; the content letterboxes itself. */
        maxHeight?: number;
        /** never: always an edge-to-edge band. unlessWide: a band beside a sidebar, a framed box everywhere else. */
        boxing?: 'never' | 'unlessWide';
        /** CSS colour behind the content; default the card colour. */
        background?: string;
        /** Tiles `--canon-pattern` faintly under the content. A CanonSplit banner always has it. */
        pattern?: boolean;
        /**
         * Takes the band's height from the content's own height at the column's
         * width, plus the rules; content with no height hides the band.
         */
        fitting?: boolean;
        /** With `fitting`: a change of the content's height at the same width animates the band. */
        animated?: boolean;
    };
    Blocks: {
        default: [];
    };
    Element: HTMLDivElement;
}
/**
 * Edge-to-edge band for a picture, a preview or a drawing surface, ruled
 * above and below. As a page section it spans its column; as a CanonSplit
 * banner it spans every column. Place it between blocks of CanonRows.
 */
export default class CanonCanvas extends Component<CanonCanvasSignature> {
    fitted?: number;
    eases: boolean;
    get collapsed(): boolean | undefined;
    get style(): import("@ember/template").TrustedHTML;
    fit: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
}
//# sourceMappingURL=canon-canvas.d.ts.map
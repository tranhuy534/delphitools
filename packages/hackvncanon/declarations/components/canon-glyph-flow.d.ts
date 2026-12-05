import Component from '@glimmer/component';
import { htmlSafe } from '@ember/template';
import { type Frame, type GlyphKind } from '../lib/glyph-rows.ts';
import '../styles/tokens.css';
import './canon-glyph-flow.css';
export interface GlyphMetrics {
    /** Height of a row of glyphs. */
    height: number;
    rowGap: number;
    /** Room between glyphs in a row; a space glyph adds its own width. */
    gap: number;
}
export interface CanonGlyphFlowSignature<G> {
    Args: {
        glyphs: G[];
        metrics: GlyphMetrics;
        measure: (glyph: G) => number;
        kind: (glyph: G) => GlyphKind;
        /** Glyph kept in view with a row of context above it; none keeps the last row in view. */
        focus?: number;
        /** A change slides, grows and fades the glyphs; default true. */
        animated?: boolean;
        equals?: (a: G, b: G) => boolean;
        /** What the glyphs say, for assistive technology. */
        label?: string;
    };
    Blocks: {
        /** Paints one glyph into its box; the index is null for a glyph fading out. */
        default: [glyph: G, index: number | null];
        /** The picture with no glyphs, in the content area. */
        empty: [];
    };
    Element: HTMLDivElement;
}
interface Placed<G> {
    glyph: G;
    index: number;
    frame: Frame;
    from: Frame;
    appearing: boolean;
    moves: boolean;
    style: ReturnType<typeof htmlSafe>;
}
/**
 * A transliteration drawn as glyphs in wrapped rows, the last row in view:
 * the banner of the text tools. On a change the glyphs that match at the
 * start and the end slide to their new places, new ones grow in and removed
 * ones fade.
 */
export default class CanonGlyphFlow<G> extends Component<CanonGlyphFlowSignature<G>> {
    #private;
    width: number;
    height: number;
    measureSize: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    get area(): Frame;
    layout(glyphs: G[]): {
        frames: Frame[];
        window: Frame;
    };
    get scene(): {
        items: Placed<G>[];
        ghosts: {
            glyph: G;
            style: ReturnType<typeof htmlSafe>;
        }[];
        empty: boolean;
        clip: import("@ember/template").TrustedHTML;
        area: import("@ember/template").TrustedHTML;
    };
}
export {};
//# sourceMappingURL=canon-glyph-flow.d.ts.map
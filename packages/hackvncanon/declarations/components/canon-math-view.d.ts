import Component from '@glimmer/component';
import { type Box, type Ink } from '../lib/math/typeset.ts';
import '../styles/tokens.css';
import './canon-math-view.css';
export interface CanonMathViewSignature {
    Args: {
        /** nerdamer syntax; text that does not parse is set upright as it is. */
        text?: string;
        /** A box set elsewhere; wins over `text`. */
        box?: Box;
        /** Font size in px; default 22. */
        size?: number;
        ink?: Ink;
        /** Sets a result as written by hand: falling powers, fractions, roots. */
        presents?: boolean;
        /** Placeholder opacity. */
        faint?: boolean;
        /** Every atom in the current colour, as a key label. */
        mono?: boolean;
        /** A change slides the glyphs that stay, grows new ones and fades removed ones. */
        morphs?: boolean;
        /** Accessible name; default the text. */
        label?: string;
    };
    Element: Element;
}
/**
 * Typeset atoms drawn at their own size, scaled down to fit a narrower
 * frame and centred (CanonMathView). With `morphs`, a change animates
 * through CanonMathMorph.
 */
export default class CanonMathView extends Component<CanonMathViewSignature> {
    get box(): Box;
    get label(): string | undefined;
    get morphStyle(): import("@ember/template").TrustedHTML;
    morph: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [Box];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: SVGGElement;
    }>;
}
//# sourceMappingURL=canon-math-view.d.ts.map
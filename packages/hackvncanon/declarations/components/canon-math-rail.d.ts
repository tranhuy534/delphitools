import Component from '@glimmer/component';
import type { Key } from '../lib/math/expression.ts';
import '../styles/tokens.css';
import './canon-math-rail.css';
export interface CanonMathRailSignature {
    Args: {
        /** Moves the caret; false when it could not move. */
        onStep?: (key: Key) => boolean;
        short?: boolean;
    };
    Element: HTMLDivElement;
}
export declare const railHeights: {
    regular: number;
    short: number;
};
/** Sideways drag, in px, per caret place. */
export declare const stride = 16;
export declare const arrowWidth = 50;
/**
 * The caret's controls, under the expression: ribs that slide with a
 * sideways drag, one caret place per stride, then the four arrow keys.
 */
export default class CanonMathRail extends Component<CanonMathRailSignature> {
    phase: number;
    get style(): import("@ember/template").TrustedHTML;
    get ribStyle(): import("@ember/template").TrustedHTML;
    step: (key: Key) => boolean;
    drag: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
}
//# sourceMappingURL=canon-math-rail.d.ts.map
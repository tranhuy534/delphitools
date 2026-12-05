import Component from '@glimmer/component';
import type { MathEditing } from '../lib/math/editing.ts';
import { type Box } from '../lib/math/typeset.ts';
import '../styles/tokens.css';
import './canon-math-view.css';
import './canon-math-editor.css';
export interface CanonMathEditorSignature {
    Args: {
        editing: MathEditing;
        /** Font size in px; default 30. */
        size?: number;
    };
    Element: HTMLDivElement;
}
export declare const padding = 16;
export declare const blinkSeconds = 0.53;
/** Seconds of holding before the caret follows the pointer. */
export declare const dragDelay = 0.22;
/**
 * The expression being edited, typeset, with a blinking caret. A tap moves
 * the caret to the nearest place; held, the caret follows the pointer.
 */
export default class CanonMathEditor extends Component<CanonMathEditorSignature> {
    get box(): Box;
    get text(): string;
    draw: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [Box];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
}
//# sourceMappingURL=canon-math-editor.d.ts.map
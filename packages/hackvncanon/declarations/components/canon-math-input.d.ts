import Component from '@glimmer/component';
import type Owner from '@ember/owner';
import { MathEditing } from '../lib/math/editing.ts';
import { type Key } from '../lib/math/expression.ts';
import '../styles/tokens.css';
import './canon-math-input.css';
export interface CanonMathInputSignature {
    Args: {
        /** nerdamer syntax. */
        text?: string;
        variable?: string;
        /** Typed once the sheet opens. */
        keys?: Key[];
        /** The element whose pane the sheet docks to on a regular width. */
        source?: HTMLElement;
        /** Every edit, with the text. */
        onChange?: (text: string) => void;
        /** The sheet closed, with the text. */
        onClose?: (text: string) => void;
    };
    Element: HTMLDialogElement;
}
/** Editor height, and the height in a short window. */
export declare const editorHeights: {
    regular: number;
    short: number;
};
/** Windows shorter than this get the short keys and editor. */
export declare const shortWindow = 800;
/** Widest the docked sheet gets. */
export declare const maxWidth = 560;
/** Gap between the display and the keypad. */
export declare const gap = 12;
/** Container width from which the sheet docks to the pane: CanonSplit's two-column width. */
export declare const regularWidth = 640;
/** Drag, in px, or speed, in px per second, that closes the sheet. */
export declare const closing: {
    distance: number;
    speed: number;
};
/** Height of the content, without the bottom safe area. */
export declare function contentHeight(short: boolean): number;
/**
 * The expression over its caret rail and the keypad, as a sheet
 * (CanonMathInputViewController with CanonPaneSheetPresentation). On a
 * compact container a bottom sheet with a small and a large height; on a
 * regular one docked to the bottom of the source's pane. Done, Enter,
 * Escape, a drag down or a click outside closes it.
 */
export default class CanonMathInput extends Component<CanonMathInputSignature> {
    #private;
    large: boolean;
    pane?: {
        left: number;
        width: number;
    };
    editing: MathEditing;
    short: boolean;
    docked: boolean;
    constructor(owner: Owner, args: CanonMathInputSignature['Args']);
    get style(): import("@ember/template").TrustedHTML;
    /** The source's pane, the nearest CanonPage, or the whole window. */
    measurePane: () => void;
    step: (key: Key) => boolean;
    type: (key: Key) => undefined;
    finish: () => void;
    present: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLDialogElement;
    }>;
}
//# sourceMappingURL=canon-math-input.d.ts.map
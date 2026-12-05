import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-dialog.css';
/** Closes with the motion out; `onClose` then gets `returnValue`. */
export type CanonDialogClose = (returnValue?: string) => void;
export interface CanonDialogSignature {
    Args: {
        /** Opens with `showModal`. The owner sets it back to false in `onClose`; setting it false itself closes at once, without motion. */
        open: boolean;
        /** The heading, and the dialog's accessible name. */
        title?: string;
        /** Text under the heading, and the accessible description. */
        message?: string;
        /** role alertdialog; a click on the backdrop does not close it. */
        alert?: boolean;
        /** Escape and a click on the backdrop close it; default true. */
        dismissable?: boolean;
        /** Every close, with the return value: the argument to `close`, or the value of the button that submitted a `method="dialog"` form. */
        onClose?: (returnValue: string) => void;
    };
    Blocks: {
        /** Above the message, under the heading: a search field, a row. */
        header: [close: CanonDialogClose];
        /** Rows, separated by hairlines; scrolls when the dialog is full. */
        default: [close: CanonDialogClose];
        /** Buttons, laid in a CanonGrid. */
        footer: [close: CanonDialogClose];
    };
    Element: HTMLDialogElement;
}
/**
 * A modal dialog: the platform's `<dialog>` with `showModal`, so the top
 * layer, the focus trap, Escape and `inert` on the page are the browser's.
 * Content renders while `open`; focus returns to the element that had it.
 */
export default class CanonDialog<A extends CanonDialogSignature['Args'] = CanonDialogSignature['Args']> extends Component<Omit<CanonDialogSignature, 'Args'> & {
    Args: A;
}> {
    #private;
    titleId: string;
    messageId: string;
    element?: HTMLDialogElement;
    get classNames(): string;
    get dismissable(): boolean;
    /** Keyframes of the motion in; played backwards on the way out. */
    keyframes(): Keyframe[];
    close: CanonDialogClose;
    present: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [boolean];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLDialogElement;
    }>;
}
//# sourceMappingURL=canon-dialog.d.ts.map
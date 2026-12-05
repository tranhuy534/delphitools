import Component from '@glimmer/component';
import type Owner from '@ember/owner';
import { type Key } from '../lib/math/expression.ts';
import '../styles/tokens.css';
import './canon-math-field.css';
export interface CanonMathFieldSignature {
    Args: {
        /** nerdamer syntax. */
        text?: string;
        /** The letter the keypad offers first, and the variable of derivatives, integrals and limits. */
        variable?: string;
        /** Shown faint while the text is empty, in the same syntax. */
        placeholder?: string;
        /** Font size in px; default 22. */
        size?: number;
        /** Every edit made in the keypad sheet. */
        onChange?: (text: string) => void;
        /** The sheet closed, with the text. */
        onCompletion?: (text: string) => void;
        /** Lets insert keys beside the field open it and type. */
        handle?: CanonMathFieldHandle;
    };
    Element: HTMLButtonElement;
}
/** Opens a CanonMathField from outside it, as `field.edit(then:)` does. */
export declare class CanonMathFieldHandle {
    field?: CanonMathField;
    /** Opens the keypad sheet, then types `keys`. */
    edit: (keys?: Key[]) => void | undefined;
}
/**
 * An expression typeset in a flush cell; a click opens the keypad sheet
 * (CanonMathField). `onChange` runs on every edit made there, `onCompletion`
 * when the sheet closes.
 */
export default class CanonMathField extends Component<CanonMathFieldSignature> {
    #private;
    editing: boolean;
    pendingKeys: Key[];
    edited?: {
        text: string;
        over?: string;
    };
    constructor(owner: Owner, args: CanonMathFieldSignature['Args']);
    /** The last edit, until the owner passes a different text. */
    get text(): string;
    get variable(): string;
    get box(): import("../lib/math/typeset.ts").Box;
    get source(): HTMLButtonElement | undefined;
    remember: (button: HTMLButtonElement) => void;
    edit(keys?: Key[]): void;
    open: () => void;
    changed: (text: string) => void;
    closed: (text: string) => void;
    willDestroy(): void;
}
//# sourceMappingURL=canon-math-field.d.ts.map
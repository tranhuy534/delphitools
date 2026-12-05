import Component from '@glimmer/component';
import { type Rgb } from '../lib/colour.ts';
import '../styles/tokens.css';
import './canon-colour-notation-input.css';
export interface CanonColourNotationInputSignature {
    Args: {
        /** Shown as hex while the field is not being typed in. */
        colour?: Rgb;
        /** A formatted value shown instead of `colour`'s hex. */
        text?: string;
        /** A picked colour, and a typed one read by the default `parse`. */
        onColour?: (colour: Rgb) => void;
        /**
         * Reads typed text and uses it; false turns the text red. The default
         * reads any notation `parseColour` knows and passes it to `onColour`.
         */
        parse?: (text: string) => boolean;
        placeholder?: string;
        /** Id of the element that names the field, such as a row title. */
        labelledBy?: string;
        label?: string;
    };
    Element: HTMLDivElement;
}
/** Typed text is read after this pause, on Return, and when the field loses focus. */
export declare const typingPauseMs = 400;
/**
 * A colour typed in any notation beside an eyedropper cell. The eyedropper
 * is the browser's EyeDropper and is left out where the browser has none.
 */
export default class CanonColourNotationInput extends Component<CanonColourNotationInputSignature> {
    #private;
    typed?: {
        text: string;
        over: string;
    };
    fails: boolean;
    readonly hasEyedropper: boolean;
    get shown(): string;
    get value(): string;
    get failing(): boolean;
    parse: (text: string) => boolean;
    read: () => void;
    type: (text: string) => void;
    focus: () => void;
    leave: () => void;
    pick: () => Promise<void>;
    willDestroy(): void;
}
//# sourceMappingURL=canon-colour-notation-input.d.ts.map
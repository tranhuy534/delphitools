import Component from '@glimmer/component';
import '../styles/tokens.css';
import './canon-text-input.css';
export interface CanonTextInputSignature {
    Args: {
        /** Starting text; later changes to the arg are not followed. */
        value?: string;
        placeholder?: string;
        /** Height of the text area in px; default 128. */
        height?: number;
        /** Accessible name of the text area; default Input. */
        label?: string;
        /** Typing arrives once it pauses; Paste and Clear arrive at once. */
        onChange?: (text: string) => void;
    };
    Element: HTMLDivElement;
}
/** Seconds typing must pause before `onChange`. */
export declare const typingDelay = 0.4;
/** The input block of a text tool: a text area with Paste and Clear under it. */
export default class CanonTextInput extends Component<CanonTextInputSignature> {
    #private;
    text: string;
    typed: (text: string) => void;
    /** Text set from code reaches `onChange` at once. */
    setText(text: string): void;
    paste: () => Promise<void>;
    clear: () => void;
    willDestroy(): void;
}
//# sourceMappingURL=canon-text-input.d.ts.map
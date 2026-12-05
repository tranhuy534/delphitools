import Component from '@glimmer/component';
import type CanonToastService from '../services/canon-toast.ts';
import '../styles/tokens.css';
import './canon-value-line.css';
export type CanonValueLineLayout = 'beside' | 'above' | 'wrapping' | 'numbered';
export interface CanonValueLineSignature {
    Args: {
        label: string;
        /** Null or undefined shows a dash and turns copying off. */
        value?: string | null;
        /**
         * beside: the label in a column `labelWidth` wide, the value on one line.
         * above: the label over the value. wrapping: the label as wide as it is,
         * the value wrapping by character. numbered: a list index as the label.
         */
        layout?: CanonValueLineLayout;
        /** Width of the label column in px for `beside`; fit it to the longest label among sibling lines. */
        labelWidth?: number;
        /** For `numbered`: a long value wraps by character instead of being cut off. */
        wraps?: boolean;
        /** Seconds after a change before the new value fades in; unset changes it at once. */
        fadeDelay?: number;
        /** Marks the chosen line of a list. */
        lit?: boolean;
        /** CSS colour for each character of the value; unset sets the value in one colour. */
        tint?: (character: string) => string;
        disabled?: boolean;
    };
    Element: HTMLButtonElement;
}
/** A name and a value in a flush cell; a tap copies the value and confirms with the toast. */
export default class CanonValueLine extends Component<CanonValueLineSignature> {
    toast: CanonToastService;
    get layout(): CanonValueLineLayout;
    get shown(): string;
    get disabled(): boolean;
    get characters(): {
        character: string;
        style: import("@ember/template").TrustedHTML;
    }[] | undefined;
    get ariaLabel(): string;
    get style(): import("@ember/template").TrustedHTML;
    copy: () => undefined;
}
//# sourceMappingURL=canon-value-line.d.ts.map
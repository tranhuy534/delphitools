import Component from '@glimmer/component';
import type { ComponentLike } from '@glint/template';
import '../styles/tokens.css';
import './canon-button.css';
export type CanonButtonKind = 'primary' | 'secondary' | 'cell' | 'segment';
export interface CanonButtonSignature {
    Args: {
        /** The title. Empty shows the icon alone. */
        text?: string;
        /** Rendered as the symbol; the consumer supplies it (lucide in the web app). */
        icon?: ComponentLike;
        /**
         * inline: small, beside the title. oversized: large and faint behind the
         * title, turned, cut off by the trailing and bottom edges. Keep it rare.
         */
        iconStyle?: 'inline' | 'oversized';
        /**
         * primary: the tool's main verb, fills its container. secondary: fills
         * its container. cell: content width, the enclosing grid or flush row
         * draws the lines. segment: a cell that shows `selected`.
         */
        kind?: CanonButtonKind;
        selected?: boolean;
        disabled?: boolean;
        /** Accessible name when the title is empty or dropped. */
        label?: string;
        onClick?: () => void;
        /** Holding the button runs onClick again and again; a tap runs it once. */
        repeats?: boolean;
        /** Shows Copied with a check for 1.5 s after each click. */
        flashesCopied?: boolean;
    };
    Element: HTMLButtonElement;
}
/** Seconds before a held button repeats, between repeats, and between repeats after ten. */
export declare const repeatTiming: {
    readonly delay: 0.4;
    readonly interval: 0.09;
    readonly fast: 0.04;
};
export declare const flashSeconds = 1.5;
export default class CanonButton extends Component<CanonButtonSignature> {
    #private;
    flashing: boolean;
    get kind(): CanonButtonKind;
    get text(): string;
    get icon(): ComponentLike | undefined;
    get oversized(): boolean;
    get filled(): boolean;
    /** A grid drops the title of a filling button with a symbol when it does not fit. */
    get fits(): boolean;
    get label(): string | undefined;
    click(): void;
    flash(): void;
    repeat: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLButtonElement;
    }>;
    willDestroy(): void;
}
//# sourceMappingURL=canon-button.d.ts.map
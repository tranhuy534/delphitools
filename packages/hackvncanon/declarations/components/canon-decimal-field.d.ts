import Component from '@glimmer/component';
import '../styles/tokens.css';
export interface CanonDecimalFieldSignature {
    Args: {
        value: number;
        /** Default 0, or no lower bound when `signed`. */
        min?: number;
        max?: number;
        /** Default "s". */
        unit?: string;
        /** Default 0.1. */
        step?: number;
        /** Places kept; default 3. */
        decimals?: number;
        /** Gives a touch keyboard a minus key; the decimal pad has none. */
        signed?: boolean;
        labelledBy?: string;
        label?: string;
        disabled?: boolean;
        onChange?: (value: number) => void;
    };
    Element: HTMLDivElement;
}
/** Typing commits after this pause, or when the field loses focus. */
export declare const typingPauseMs = 600;
/** A decimal number with step buttons and a unit; seconds by default. */
export default class CanonDecimalField extends Component<CanonDecimalFieldSignature> {
    #private;
    held?: {
        value: number;
        over: number;
    };
    draft?: string;
    get decimals(): number;
    get unit(): string;
    get min(): number;
    get max(): number;
    get value(): number;
    get text(): string;
    apply(raw: number): void;
    step: (direction: -1 | 1) => void;
    commit(): void;
    typed: (event: Event) => void;
    key: (event: KeyboardEvent) => void;
    leave: () => void;
    willDestroy(): void;
}
//# sourceMappingURL=canon-decimal-field.d.ts.map
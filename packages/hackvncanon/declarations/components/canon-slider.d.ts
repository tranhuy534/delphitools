import Component from '@glimmer/component';
import { Hold } from '../lib/hold.ts';
import '../styles/tokens.css';
import './canon-slider.css';
export interface CanonSliderSignature {
    Args: {
        value: number;
        /** Default 0. A new range clamps the value without calling onChange. */
        min?: number;
        /** Default 1. */
        max?: number;
        /** Snaps the value to multiples of this above `min`. */
        step?: number;
        /** Text of the readout cell; default a percentage of 0 to 1. */
        readout?: (value: number) => string;
        /** Fills from the trailing edge towards the leading one: for amounts that count back from an end. */
        fillsFromTrailing?: boolean;
        labelledBy?: string;
        label?: string;
        /** `dragging` is true for a sideways drag, false for a tap or a key. */
        onChange?: (value: number, dragging: boolean) => void;
    };
    Element: HTMLDivElement;
}
/**
 * Square slider with a readout cell. A tap sets the value; a sideways drag
 * moves it, finer the further the pointer is pulled from the track.
 */
export default class CanonSlider extends Component<CanonSliderSignature> {
    hold: Hold<number>;
    dragging: boolean;
    get min(): number;
    get max(): number;
    get span(): number;
    get value(): number;
    get readout(): string;
    get style(): import("@ember/template").TrustedHTML;
    apply(raw: number): void;
    key: (event: KeyboardEvent) => void;
    drag: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
}
//# sourceMappingURL=canon-slider.d.ts.map
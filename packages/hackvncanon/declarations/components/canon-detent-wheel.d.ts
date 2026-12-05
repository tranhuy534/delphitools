import Component from '@glimmer/component';
import type Owner from '@ember/owner';
import { type DetentRange } from '../lib/detent-wheel.ts';
import '../styles/tokens.css';
import './canon-detent-wheel.css';
export interface CanonDetentWheelSignature {
    Args: {
        count: number;
        /** The centred row. A change turns the wheel there the shorter way round. */
        selected: number;
        /** Default 40. */
        rowHeight?: number;
        /** The centred row changed, by a drag, a fling, a tap, the wheel or the keys, once per row crossed. */
        onSelect?: (index: number) => void;
        /** Accessible reading of a row. */
        text?: (index: number) => string;
        label?: string;
        labelledBy?: string;
    };
    /** Paints one row: its index and `focus`, 1 on the centre line and 0 a row or more away. */
    Blocks: {
        default: [index: number, focus: number];
    };
    Element: HTMLDivElement;
}
/**
 * Rows on a drum, turned by a vertical drag or the mouse wheel, with inertia;
 * it comes to rest on a row, and the centred row is the selection. Rows
 * flatten and fade with their angle from the centre. It loops when there are
 * more rows than fit; otherwise the ends pull back like rubber.
 */
export default class CanonDetentWheel extends Component<CanonDetentWheelSignature> {
    #private;
    position: number;
    height: number;
    selected: number;
    constructor(owner: Owner, args: CanonDetentWheelSignature['Args']);
    get rowHeight(): number;
    get geometry(): {
        radius: number;
        step: number;
        fitting: number;
    };
    get loops(): boolean;
    get range(): DetentRange;
    get rows(): {
        key: number;
        index: number;
        focus: number;
        style: import("@ember/template").TrustedHTML;
    }[];
    get style(): import("@ember/template").TrustedHTML;
    get valueText(): string | undefined;
    clampIndex(index: number): number;
    place(position: number): void;
    run(): void;
    stop(): void;
    /** Turns to `index`, the shorter way round when the wheel loops. */
    select(index: number, animated: boolean): void;
    /** Moves by `rows` of drag, pulled short past the ends. */
    drag(rows: number): void;
    release(velocity: number): void;
    measure: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    follow: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [number, number];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    grabs: () => boolean;
    begin: (event: PointerEvent) => void;
    move: (event: PointerEvent) => void;
    end: (event: PointerEvent) => void;
    tap(event: PointerEvent): void;
    key: (event: KeyboardEvent) => void;
    willDestroy(): void;
}
//# sourceMappingURL=canon-detent-wheel.d.ts.map
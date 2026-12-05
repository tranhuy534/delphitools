import Component from '@glimmer/component';
import { htmlSafe } from '@ember/template';
import { type Key } from '../lib/math/expression.ts';
import { type Family, type Spec } from '../lib/math/keypad.ts';
import { type Box } from '../lib/math/typeset.ts';
import '../styles/tokens.css';
import './canon-math-keypad.css';
export interface CanonMathKeypadSignature {
    Args: {
        /** The first letter key, and the variable of d/dx, ∫ and lim; default x. */
        variable?: string;
        /** The short keys, for a short window. */
        short?: boolean;
        onKey?: (key: Key) => void;
        onDone?: () => void;
    };
    Element: HTMLDivElement;
}
interface PlacedKey {
    spec: Spec;
    face: Box;
    label: string;
    id: string;
    style: ReturnType<typeof htmlSafe>;
}
interface Menu {
    keys: {
        key: Key;
        face: Box;
        label: string;
    }[];
    family: Family;
    page: number;
    anchor: HTMLElement;
    cell: {
        width: number;
        height: number;
    };
}
/**
 * Maths keys on four swipeable pages (numbers and operators, functions,
 * calculus, letters and constants), with delete, clear and Done beside every
 * page. Hyperbolic and reciprocal trig sit in submenus. A slot key typed on a
 * later page returns to the numbers, since the slot usually takes a number
 * next.
 */
export default class CanonMathKeypad extends Component<CanonMathKeypadSignature> {
    #private;
    progress: number;
    pageWidth: number;
    menu?: Menu;
    get variable(): string;
    get keyHeight(): number;
    get labelSize(): number;
    get page(): number;
    get style(): import("@ember/template").TrustedHTML;
    /** Faces are set once per variable and key size. */
    get built(): PlacedKey[][];
    get pages(): {
        keys: PlacedKey[];
        index: number;
        away: boolean;
        style: import("@ember/template").TrustedHTML;
    }[];
    get clearFace(): Box;
    type: (key: Key, page: number) => void;
    delete: () => void | undefined;
    clear: () => void | undefined;
    done: () => void | undefined;
    show: (index: number) => void;
    pager: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    openMenu: (placed: PlacedKey, page: number) => void;
    closeMenu: () => void;
    get menuStyle(): import("@ember/template").TrustedHTML | undefined;
    /** Opens over its key, growing out of the key's top edge; a touch elsewhere or Escape closes it. */
    placeMenu: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: [Menu];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    willDestroy(): void;
}
export {};
//# sourceMappingURL=canon-math-keypad.d.ts.map
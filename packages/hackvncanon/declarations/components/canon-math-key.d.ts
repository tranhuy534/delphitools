import Component from '@glimmer/component';
import type { Key } from '../lib/math/expression.ts';
import { type Family } from '../lib/math/keypad.ts';
import type { Box } from '../lib/math/typeset.ts';
import '../styles/tokens.css';
import './canon-math-key.css';
export interface CanonMathKeySignature {
    Args: {
        /** The key typed; gives the label, the family and the spoken name. */
        key?: Key;
        /** The letter the derivative key shows; default x. */
        variable?: string;
        /** Label size in px before `scale`; default 24, the regular key's. */
        size?: number;
        scale?: number;
        /** A label set elsewhere, instead of the key's. */
        face?: Box;
        family?: Family;
        /** Accessible name; default the key's spoken name. */
        label?: string;
        /** Marks a key that opens a submenu with a chevron. */
        menu?: boolean;
        /** Holding repeats the tap, as delete does. */
        repeats?: boolean;
        onClick?: () => void;
    };
    Blocks: {
        default: [];
    };
    Element: HTMLButtonElement;
}
/** Travel in px that turns a press into a drag. */
export declare const slop = 10;
/**
 * One key: a flush cell in its family's colours with one label, set large
 * and centred (CanonMathKeyView). A tap does one thing; a drag past the slop
 * does nothing. Outside the keypad it is the insert cell
 * (`CanonMathKeypad.cell`).
 */
export default class CanonMathKey extends Component<CanonMathKeySignature> {
    #private;
    get family(): Family;
    get face(): Box | undefined;
    get label(): string | undefined;
    click(): void;
    stroke: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLButtonElement;
    }>;
    willDestroy(): void;
}
//# sourceMappingURL=canon-math-key.d.ts.map
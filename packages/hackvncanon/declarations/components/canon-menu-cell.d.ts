import Component from '@glimmer/component';
import { Hold } from '../lib/hold.ts';
import '../styles/tokens.css';
import './canon-menu-cell.css';
export interface CanonMenuCellSignature {
    Args: {
        items: string[];
        /** Undefined shows the placeholder: a value set elsewhere that matches no choice. */
        selected?: number;
        /** Default an em dash. */
        placeholder?: string;
        labelledBy?: string;
        label?: string;
        disabled?: boolean;
        /** Every choice sends onChange, the one shown too, and the system menu marks none: for a list of places to go. */
        repicks?: boolean;
        onChange?: (index: number) => void;
    };
    Element: HTMLDivElement;
}
/**
 * A flush cell that shows one choice and opens the system menu of all of
 * them: a native select laid invisibly over the cell.
 */
export default class CanonMenuCell extends Component<CanonMenuCellSignature> {
    hold: Hold<number>;
    get selected(): number | undefined;
    get title(): string | undefined;
    get placeholder(): string;
    get blank(): boolean;
    get options(): {
        title: string;
        value: string;
        selected: boolean;
    }[];
    pick: (event: Event) => void;
}
//# sourceMappingURL=canon-menu-cell.d.ts.map
import Component from '@glimmer/component';
import type { ComponentLike } from '@glint/template';
import { Hold } from '../lib/hold.ts';
import '../styles/tokens.css';
export interface CanonSegmentedSignature {
    Args: {
        /** Titles; with `icons`, what assistive technology reads. A new array drops a pick. */
        items: string[];
        /** Cells that show a symbol instead of the title, one per item. */
        icons?: ComponentLike[];
        /** Default the first cell; null picks none. */
        selected?: number | null;
        columns?: number;
        boxed?: boolean;
        disabled?: boolean;
        /** Indices of choices that cannot be taken now; they stay, greyed. */
        disabledIndices?: number[];
        onChange?: (index: number) => void;
    };
    Element: HTMLDivElement;
}
/** Single selection from a flush grid of cells. */
export default class CanonSegmented extends Component<CanonSegmentedSignature> {
    hold: Hold<number>;
    get selected(): number;
    get cells(): {
        index: number;
        title: string;
        icon: ComponentLike | undefined;
        selected: boolean;
        disabled: boolean;
    }[];
    pick: (index: number) => void;
}
//# sourceMappingURL=canon-segmented.d.ts.map
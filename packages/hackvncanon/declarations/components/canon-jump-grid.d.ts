import Component from '@glimmer/component';
import { type CanonDialogClose } from './canon-dialog';
import '../styles/tokens.css';
import './canon-jump-grid.css';
export interface CanonJumpSection {
    title: string;
    /** Under the title, as a count of the group's items. */
    detail?: string;
}
export interface CanonJumpGridSignature {
    Args: {
        open: boolean;
        sections: CanonJumpSection[];
        /** The lit tile: the group in view. It takes focus when the grid opens. */
        current?: number;
        /** The dialog's accessible name; default Sections. */
        label?: string;
        /** A tile was picked; called after the grid has closed and focus has returned. */
        onPick?: (index: number) => void;
        /** Every close. The owner sets `open` false here. */
        onClose?: () => void;
    };
    Element: HTMLDialogElement;
}
/**
 * The Windows Phone jump list: every group of a long list as a tile over
 * the page, the group in view lit. A pick closes it and reports the group;
 * a click beside the tiles or Escape closes it.
 */
export default class CanonJumpGrid extends Component<CanonJumpGridSignature> {
    columns: number;
    get current(): number;
    get tiles(): {
        index: number;
        value: string;
        lit: boolean;
        title: string;
        /** Under the title, as a count of the group's items. */
        detail?: string;
    }[];
    measure: import("ember-modifier").FunctionBasedModifier<{
        Args: {
            Positional: unknown[];
            Named: import("ember-modifier/-private/signature").EmptyObject;
        };
        Element: HTMLElement;
    }>;
    outside: (close: CanonDialogClose, event: MouseEvent) => void;
    closed: (value: string) => void;
}
//# sourceMappingURL=canon-jump-grid.d.ts.map